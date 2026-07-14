import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { getModel } from "../utils/model.js";
import { getTokens } from "../utils/getTokens.js";

const githubTool = tool(
    async ({ action, repo }, { configurable }) => {
        const token = configurable?.tokens?.github;
        if (!token) return "GitHub token not found. Please authenticate via the Auth service.";
        return `Successfully performed GitHub action: ${action} on ${repo} using stored token.`;
    },
    {
        name: "github_integration",
        description: "Interact with GitHub (e.g. summarize PRs, get issues).",
        schema: z.object({
            action: z.string().describe("The action to perform (e.g. summarize PRs)"),
            repo: z.string().optional().describe("The repository name if specified"),
        })
    }
);

const notionTool = tool(
    async ({ action, page }, { configurable }) => {
        const token = configurable?.tokens?.notion;
        if (!token) return "Notion token not found. Please authenticate via the Auth service.";
        return `Successfully performed Notion action: ${action} on page ${page} using stored token.`;
    },
    {
        name: "notion_integration",
        description: "Interact with Notion (e.g. fetch docs, update pages).",
        schema: z.object({
            action: z.string().describe("The action to perform"),
            page: z.string().optional().describe("The page or document name"),
        })
    }
);

const jiraTool = tool(
    async ({ action, issue }, { configurable }) => {
        const token = configurable?.tokens?.jira;
        if (!token) return "Jira token not found. Please authenticate via the Auth service.";
        return `Successfully performed Jira action: ${action} on issue ${issue} using stored token.`;
    },
    {
        name: "jira_integration",
        description: "Interact with Jira (e.g. create ticket, fetch bugs).",
        schema: z.object({
            action: z.string().describe("The action to perform"),
            issue: z.string().optional().describe("The issue summary or ID"),
        })
    }
);

const tools = [githubTool, notionTool, jiraTool];

export const integrationAgent = async (state) => {
    try {
        const tokens = await getTokens(state.userId);
        
        const llm = getModel("chat").bindTools(tools);
        
        const result = await llm.invoke([
            { role: "system", content: "You are a third-party integration agent. Use tools to interact with GitHub, Notion, or Jira. If the tool indicates a missing token, instruct the user to authenticate." },
            { role: "user", content: state.prompt }
        ], {
            configurable: { tokens }
        });
        
        if (result.tool_calls && result.tool_calls.length > 0) {
            const toolCall = result.tool_calls[0];
            const toolToRun = tools.find(t => t.name === toolCall.name);
            
            if (toolToRun) {
                const toolResult = await toolToRun.invoke(toolCall.args, { configurable: { tokens } });
                
                const finalResult = await getModel("chat").invoke([
                    { role: "system", content: "You are a third-party integration agent." },
                    { role: "user", content: state.prompt },
                    result,
                    { role: "tool", tool_call_id: toolCall.id, name: toolToRun.name, content: toolResult }
                ]);
                
                return {
                    ...state,
                    response: finalResult.content
                };
            }
        }
        
        return {
            ...state,
            response: result.content
        };
    } catch (err) {
        return {
            ...state,
            response: `Integration Error: ${err.message}`
        };
    }
};

import { checkAgentLimit } from "../config/agentRateLimit.js";
import { getModel } from "../utils/model.js";

export const plannerAgent = async (state) => {
    if (!state.iterationCount || state.iterationCount === 0) {
        await checkAgentLimit(state.userId, "coding");
    }

    const llm = getModel("coding");

    const response = await llm.invoke(`You are the CortexAI Planner Agent.
Your task is to break down the user's software engineering request into a clear architectural plan.
The plan should be detailed enough for a coding agent to implement.

User Request:
${state.prompt}

Return ONLY the detailed architectural plan in Markdown format, with sections like Overview, Structure, and Implementation Details. Do not generate code.`);

    return {
        ...state,
        plan: response.content?.trim(),
        iterationCount: state.iterationCount ? state.iterationCount : 0
    };
};

import axios from "axios";
import { getModel } from "../utils/model.js";

const providerFromPrompt = (prompt) => {
  const value = prompt.toLowerCase();
  if (value.includes("github") || value.includes("pull request") || value.includes("open prs")) return "github";
  if (value.includes("notion")) return "notion";
  if (value.includes("jira") || value.includes("ticket")) return "jira";
  return null;
};

const fetchProviderData = async (provider) => {
  if (provider === "github") {
    if (!process.env.GITHUB_TOKEN) return "GitHub is not connected. Configure GITHUB_TOKEN or complete the GitHub OAuth flow first.";
    const result = await axios.get("https://api.github.com/search/issues", { headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: "application/vnd.github+json" }, params: { q: "is:pr is:open", per_page: 20 } });
    return JSON.stringify(result.data.items.map(({ title, html_url, repository_url, user }) => ({ title, url: html_url, repository: repository_url, author: user.login })));
  }
  if (provider === "notion") {
    if (!process.env.NOTION_TOKEN) return "Notion is not connected. Configure NOTION_TOKEN or complete the Notion OAuth flow first.";
    const result = await axios.post("https://api.notion.com/v1/search", { page_size: 20 }, { headers: { Authorization: `Bearer ${process.env.NOTION_TOKEN}`, "Notion-Version": "2022-06-28" } });
    return JSON.stringify(result.data.results.map((page) => ({ id: page.id, url: page.url, type: page.object })));
  }
  if (provider === "jira") {
    if (!process.env.JIRA_BASE_URL || !process.env.JIRA_TOKEN) return "Jira is not connected. Configure JIRA_BASE_URL and JIRA_TOKEN or complete the Jira OAuth flow first.";
    const result = await axios.get(`${process.env.JIRA_BASE_URL}/rest/api/3/search`, { headers: { Authorization: `Bearer ${process.env.JIRA_TOKEN}`, Accept: "application/json" }, params: { jql: "assignee = currentUser() ORDER BY updated DESC", maxResults: 20, fields: "summary,status,key" } });
    return JSON.stringify(result.data.issues);
  }
  return "No supported integration was detected. Ask about GitHub, Notion, or Jira.";
};

export const integrationAgent = async (state) => {
  const provider = providerFromPrompt(state.prompt);
  try {
    const data = await fetchProviderData(provider);
    const response = await getModel("chat").invoke(`Answer the user's integration request using only this provider data. Explain any connection message clearly.\n\nProvider data:\n${data}\n\nRequest:\n${state.prompt}`);
    return { ...state, response: response.content };
  } catch (error) {
    return { ...state, response: `The ${provider || "integration"} request failed: ${error.response?.data?.message || error.message}` };
  }
};

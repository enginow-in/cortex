import { TavilySearch } from "@langchain/tavily";

if (!process.env.TAVILY_API_KEY || process.env.TAVILY_API_KEY.includes("your_tavily_api_key_here") || process.env.TAVILY_API_KEY.trim() === "") {
  console.warn("⚠️ Warning: TAVILY_API_KEY is not configured. Tavily Search agent will fail at runtime.");
}

export const searchTool = new TavilySearch({
  maxResults: 5,
  topic: "general",
  includeImages:true
});

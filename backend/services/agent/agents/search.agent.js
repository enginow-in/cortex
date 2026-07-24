import { checkAgentLimit } from "../config/agentRateLimit.js";
import { deductCredits } from "../utils/deductCredits.js";
import { searchTool } from "../utils/tavily.js";

export const searchAgent = async (state) => {
  try {
    // checkAgentLimit is now inside the try block so any thrown error (rate limit
    // exceeded, DB failure) is caught and returned as a structured response instead
    // of crashing the LangGraph agent node with an unhandled rejection.
    await checkAgentLimit(state.userId, "search");

    const results = await searchTool.invoke({ query: state.prompt });

    // Deduct credits only after a successful search result.
    // Previously, deductCredits was called BEFORE the try block, meaning any
    // Tavily timeout, API failure, or rate-limit error charged the user with
    // zero results returned and no recovery path.
    await deductCredits(state.userId, "search");

    return {
      ...state,
      searchResults: results,
    };

  } catch (error) {
    console.error("[searchAgent] error:", error?.message || error);

    // Credits are NOT deducted on failure — user is not charged for a failed search.
    return {
      ...state,
      searchResults: [],
      response: "Search failed. Your credits were not deducted. Please try again.",
    };
  }
};
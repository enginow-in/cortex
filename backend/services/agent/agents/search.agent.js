import { checkAgentLimit } from "../config/agentRateLimit.js";
import { deductCredits } from "../utils/deductCredits.js";
import { searchTool } from "../utils/tavily.js";

export const searchAgent = async (state) => {
  await checkAgentLimit(state.userId, "search");

  try {
    const results = await searchTool.invoke({ query: state.prompt });

    console.log(results);

    // Deduct credits only after a successful search result.
    // Previously, deductCredits was called before the try block, meaning any
    // Tavily timeout or API failure would charge the user with no results returned.
    await deductCredits(state.userId, "search");

    return {
      ...state,
      searchResults: results,
    };

  } catch (error) {
    console.log(error);

    // Credits are NOT deducted on failure — user is not charged for a failed search.
    return {
      ...state,
      searchResults: [],
    };
  }
};
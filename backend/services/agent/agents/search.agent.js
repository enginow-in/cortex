import { checkAgentLimit } from "../config/agentRateLimit.js";
import { deductCredits } from "../utils/deductCredits.js";
import { searchTool } from "../utils/tavily.js";



export const searchAgent = async (state) => {
  try {
    await checkAgentLimit(
      state.userId,
      "search"
    );

    const results = await searchTool.invoke({
      query: state.prompt
    });

    await deductCredits(
      state.userId,
      "search"
    );

    return {
      ...state,
      searchResults: results
    };
  } catch (error) {
    console.error("Search Agent Error:", error);
    return {
      ...state,
      searchResults: []
    };
  }
};
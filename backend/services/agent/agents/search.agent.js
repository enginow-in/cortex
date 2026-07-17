import { checkAgentLimit } from "../config/agentRateLimit.js";
import { deductCredits } from "../utils/deductCredits.js";
import { searchTool } from "../utils/tavily.js";



export const searchAgent =
async(state)=>{
await checkAgentLimit(
    state.userId,
    "search"
  );
  await deductCredits(

        state.userId,

        "search"

    ); 
 try{

  const results =
  await searchTool.invoke({

 query:state.prompt

} );

console.log(results)

  return {

   ...state,

   searchResults:
   results,
   

  };

 }catch(error){

  console.error("Search provider request failed:", error.message);

  const searchError = new Error("Search provider unavailable");
  searchError.status = 502;
  searchError.data = {
   success: false,
   title: "Web Search Unavailable",
   message: "Live web search is temporarily unavailable. Please try again shortly."
  };

  throw searchError;

 }

};

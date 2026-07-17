import { checkAgentLimit } from "../config/agentRateLimit.js";
import { deductCredits } from "../utils/deductCredits.js";
import { refundCredits } from "../utils/refundCredits.js";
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

  console.log(error);

  // The credits were deducted up front; refund them since the search failed.
  await refundCredits(state.userId, "search");

  return {

   ...state,

   searchResults:[]

  };

 }

};
import axios from "axios";

export const getConversationHistory =
async(conversationId)=>{

 const response =
 await axios.get(

 `${process.env.CHAT_SERVICE}/get-messages/${conversationId}`,

 // Bounded timeout so a slow/hung chat service fails fast instead of leaving
 // this call (on the hot path of getMemory) pending forever and hanging the turn.
 { timeout: 10000 }

 );

 return response.data;

};
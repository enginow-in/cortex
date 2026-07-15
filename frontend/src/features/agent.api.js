import api from "../utils/axios";


export const sendPrompt =async(payload, options = {})=>{

 const { data } =await api.post( "/api/agent/chat",payload, options);
console.log(data)
 return data;

};
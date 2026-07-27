import redis from "../../../shared/redis/redis.js";
import { graph } from "../graph/supervisor.graph.js";
import { addMessage } from "../utils/memory.js";
import axios from "axios"
import fs from "fs"

export const chat =
async(req,res,next)=>{

 try{

  const {

   prompt,

   conversationId,

   agent

} = req.body;

console.log(req.body)
console.log(req.file)

await addMessage(
 conversationId,
 "user",
 prompt
);

await axios.post(`${process.env.CHAT_SERVICE}/save-message`,{
  conversationId,
  role:"user",
  content:prompt
})







  const result =
  await graph.invoke({

   prompt,

   conversationId,

   userId:
   req.headers[
    "x-user-id"
   ],
   agent,
   file:req.file

  });


  console.log("after res",result)

  await addMessage(
 conversationId,
 "assistant",
 result.response
);
await axios.post(
 `${process.env.CHAT_SERVICE}/save-message`,
 {
  conversationId,
  role:"assistant",
  content:result.response,
  images:result.images,
  artifacts:
  result.artifacts || []
 }
)

  return res.json({

 success:true,

 answer:
 result.response,
 images:result.images,
 artifacts:
 result.artifacts || []

});

 }catch(error){

  next(error)

 }finally{

  // Centralized temp-file cleanup. multer writes every uploaded file to a temp
  // path, but only the vision and pdf_rag agents unlinked it — and the router
  // short-circuits on an explicit (non-auto) agent before those branches, so
  // uploading a file with e.g. `chat`/`coding` selected leaked the temp file
  // forever. Clean up here so it runs for every request that had a file,
  // regardless of which agent ran or whether it threw. Guarded so a
  // double-unlink (agent already removed it) or missing file is a no-op.
  if (req.file?.path) {

   fs.promises
    .unlink(req.file.path)
    .catch(() => {});

  }

 }

}
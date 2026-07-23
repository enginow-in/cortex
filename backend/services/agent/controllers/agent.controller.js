import redis from "../../../shared/redis/redis.js";
import { graph } from "../graph/supervisor.graph.js";
import { addMessage } from "../utils/memory.js";
import axios from "axios"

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

 }

}

const sendEvent = (res, type, data) => {
  res.write(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
};

export const streamChat = async (req, res, next) => {
  const { prompt, conversationId, agent } = req.body;

  try {
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders();

    await addMessage(conversationId, "user", prompt);
    await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
      conversationId, role: "user", content: prompt
    });

    const input = {
      prompt,
      conversationId,
      userId: req.headers["x-user-id"],
      agent,
      file: req.file
    };
    let response = "";
    let artifacts = [];

    for await (const event of graph.streamEvents(input, { version: "v2" })) {
      if (event.event === "on_chain_start" && event.name !== "LangGraph") {
        sendEvent(res, "status", { agent: event.name });
      }

      if (event.event === "on_chat_model_stream") {
        const content = event.data?.chunk?.content;
        const token = typeof content === "string" ? content : "";
        if (token) {
          response += token;
          sendEvent(res, "token", { token });
        }
      }

      if (event.event === "on_chain_end" && event.data?.output?.artifacts) {
        artifacts = event.data.output.artifacts;
      }
    }

    await addMessage(conversationId, "assistant", response);
    await axios.post(`${process.env.CHAT_SERVICE}/save-message`, {
      conversationId, role: "assistant", content: response, artifacts
    });

    sendEvent(res, "done", { artifacts });
    res.end();
  } catch (error) {
    if (!res.headersSent) return next(error);
    sendEvent(res, "error", { message: error.message || "Agent request failed" });
    res.end();
  }
};

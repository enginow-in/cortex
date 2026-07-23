import api from "../utils/axios";


export const sendPrompt =async(payload)=>{

 const { data } =await api.post( "/api/agent/chat",payload);
console.log(data)
 return data;

};

export const sendPromptStream = async (payload, onEvent) => {
  const response = await fetch(`${import.meta.env.VITE_SERVER_URL}/api/agent/chat/stream`, {
    method: "POST",
    body: payload,
    credentials: "include"
  });

  if (!response.ok || !response.body) {
    throw new Error("Unable to start the agent stream");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { value, done } = await reader.read();
    buffer += decoder.decode(value || new Uint8Array(), { stream: !done });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const raw of events) {
      const event = raw.match(/^event: (.+)\ndata: (.+)$/s);
      if (event) onEvent(event[1], JSON.parse(event[2]));
    }
    if (done) break;
  }
};

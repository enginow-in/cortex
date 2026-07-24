import fs from "fs";
import { getModel } from "../utils/model.js";
import { uploadToS3 } from "../utils/uploadToS3.js";
import { getDownloadUrl } from "../utils/getDownloadUrl.js";

const openAiRequest = async (url, options) => {
  const response = await fetch(`https://api.openai.com/v1/${url}`, { ...options, headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, ...(options.headers || {}) } });
  if (!response.ok) throw new Error(await response.text());
  return response;
};

export const voiceAgent = async (state) => {
  try {
    if (!process.env.OPENAI_API_KEY) return { ...state, response: "Voice processing is not configured. Add OPENAI_API_KEY to the agent service." };
    if (!state.file) return { ...state, response: "Please upload an audio recording." };
    const form = new FormData();
    form.append("file", new Blob([fs.readFileSync(state.file.path)]), state.file.originalname);
    form.append("model", "whisper-1");
    const transcription = await openAiRequest("audio/transcriptions", { method: "POST", body: form });
    const { text } = await transcription.json();
    const answer = await getModel("chat").invoke(`Answer the following transcribed voice request clearly:\n\n${text}`);
    const speech = await openAiRequest("audio/speech", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ model: "tts-1", voice: "alloy", input: String(answer.content) }) });
    const audioKey = `voice-${Date.now()}.mp3`;
    await uploadToS3(Buffer.from(await speech.arrayBuffer()), audioKey, "audio/mpeg");
    return { ...state, response: answer.content, audioUrl: await getDownloadUrl(audioKey, 3600) };
  } finally {
    if (state.file?.path && fs.existsSync(state.file.path)) fs.unlinkSync(state.file.path);
  }
};

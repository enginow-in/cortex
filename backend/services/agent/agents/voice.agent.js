import fs from "fs/promises";

import axios from "axios";

import { getModel } from "../utils/model.js";

import { uploadToS3 } from "../utils/uploadToS3.js";

import { getDownloadUrl } from "../utils/getDownloadUrl.js";

import { checkAgentLimit } from "../config/agentRateLimit.js";

import { deductCredits } from "../utils/deductCredits.js";

const GROQ_API = "https://api.groq.com/openai/v1";

// Speech-to-Text via Groq's Whisper endpoint. Reuses the existing GROQ_API_KEY,
// so no new provider/key is required.
const transcribeAudio = async (filePath, mimetype, originalname) => {

  const buffer = await fs.readFile(filePath);

  const form = new FormData();

  form.append(
    "file",
    new Blob([buffer], { type: mimetype || "audio/mpeg" }),
    originalname || "audio.mp3"
  );

  form.append(
    "model",
    process.env.GROQ_STT_MODEL || "whisper-large-v3"
  );

  form.append("response_format", "json");

  const { data } = await axios.post(
    `${GROQ_API}/audio/transcriptions`,
    form,
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`
      },
      maxBodyLength: Infinity
    }
  );

  return (data.text || "").trim();
};

// Optional Text-to-Speech. Disabled unless VOICE_TTS_ENABLED=true. Returns a
// signed S3 URL for the spoken reply, or null when disabled/unavailable, so a
// TTS failure never breaks the text response.
const synthesizeSpeech = async (text) => {

  if (process.env.VOICE_TTS_ENABLED !== "true") return null;

  try {

    const { data } = await axios.post(
      `${GROQ_API}/audio/speech`,
      {
        model: process.env.GROQ_TTS_MODEL || "playai-tts",
        voice: process.env.GROQ_TTS_VOICE || "Fritz-PlayAI",
        input: text.slice(0, 1200),
        response_format: "wav"
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        },
        responseType: "arraybuffer"
      }
    );

    const fileName = `voice-${Date.now()}.wav`;

    await uploadToS3(
      Buffer.from(data),
      fileName,
      "audio/wav"
    );

    return await getDownloadUrl(fileName, 24 * 60 * 60);

  } catch (err) {

    console.log("Voice TTS skipped:", err.message);

    return null;

  }
};

export const voiceAgent = async (state) => {

  try {

    if (!state.file) {

      return {
        ...state,
        response:
          "🎙️ Please upload an audio file to use the Voice agent."
      };

    }

    await checkAgentLimit(state.userId, "voice");

    await deductCredits(state.userId, "voice");

    const transcript = await transcribeAudio(
      state.file.path,
      state.file.mimetype,
      state.file.originalname
    );

    if (!transcript) {

      return {
        ...state,
        response:
          "🎙️ I couldn't detect any speech in that audio. Please try again with a clearer recording."
      };

    }

    // Answer the spoken request (combined with any typed prompt) using the
    // standard chat model.
    const llm = getModel("chat");

    const instruction = state.prompt?.trim()
      ? `${state.prompt.trim()}\n\nTranscribed audio:\n"${transcript}"`
      : transcript;

    const answer = await llm.invoke(`
You are CortexAI Voice Agent. The user spoke to you and their words were
transcribed below. Respond helpfully and conversationally using Markdown.

${instruction}
`);

    const responseText =
      typeof answer.content === "string"
        ? answer.content
        : String(answer.content);

    const audioUrl = await synthesizeSpeech(responseText);

    let response = `**🗣️ Transcript**\n\n> ${transcript}\n\n---\n\n${responseText}`;

    if (audioUrl) {

      response += `\n\n---\n\n🔊 [Listen to the spoken reply](${audioUrl})`;

    }

    return { ...state, response };

  }

  finally {

    if (state.file) {

      try {

        await fs.unlink(state.file.path);

        console.log("Deleted:", state.file.path);

      }

      catch (err) {

        console.log(err.message);

      }

    }

  }

};

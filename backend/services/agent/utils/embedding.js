import { GoogleGenerativeAIEmbeddings }
from "@langchain/google-genai";

export const embeddings =
new GoogleGenerativeAIEmbeddings({

    apiKey:
    process.env.GOOGLE_API_KEY,

    // "gemini-embedding-001" is not a valid Gemini API model name.
    // Valid options: "text-embedding-004" (recommended) or "embedding-001" (legacy).
    model:
    "text-embedding-004"

});
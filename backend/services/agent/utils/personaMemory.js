import { QdrantVectorStore } from "@langchain/qdrant";
import { Document } from "@langchain/core/documents";
import { embeddings } from "./embedding.js";
import { getModel } from "./model.js";

const collectionForUser = (userId) => `persona-${String(userId).replace(/[^a-zA-Z0-9_-]/g, "_")}`;
const config = (userId) => ({ url: process.env.QDRANT_URL, apiKey: process.env.QDRANT_API_KEY, collectionName: collectionForUser(userId) });

const extractFacts = async (prompt, response) => {
  const result = await getModel("chat").invoke(`Extract only durable user preferences, background facts, and communication preferences from this exchange. Return one concise fact per line, or NONE if there are no durable facts. Do not include facts about the assistant.\n\nUser: ${prompt}\nAssistant: ${response}`);
  return String(result.content || "").split("\n").map((fact) => fact.replace(/^[-*\d.)\s]+/, "").trim()).filter((fact) => fact && fact.toUpperCase() !== "NONE");
};

export const retrievePersona = async (userId, prompt) => {
  if (!userId) return [];
  try {
    const store = await QdrantVectorStore.fromExistingCollection(embeddings, config(userId));
    return (await store.similaritySearch(prompt, 5)).map((doc) => doc.pageContent);
  } catch {
    return [];
  }
};

export const rememberExchange = async (userId, prompt, response) => {
  if (!userId || !response) return;
  const facts = await extractFacts(prompt, response);
  if (!facts.length) return;
  await QdrantVectorStore.fromDocuments(facts.map((fact) => new Document({ pageContent: fact, metadata: { userId, type: "persona" } })), embeddings, config(userId));
};

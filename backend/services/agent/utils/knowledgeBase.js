import fs from "fs";
import { PDFParse } from "pdf-parse";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { QdrantVectorStore } from "@langchain/qdrant";
import KnowledgeDocument from "../models/knowledgeDocument.model.js";
import { embeddings } from "./embedding.js";

const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 200 });
export const collectionForUser = (userId) => `kb-${String(userId).replace(/[^a-zA-Z0-9_-]/g, "_")}`;

const readText = async (file) => {
  if (file.mimetype === "application/pdf") {
    const parser = new PDFParse({ data: fs.readFileSync(file.path) });
    return (await parser.getText()).text;
  }
  return fs.readFileSync(file.path, "utf8");
};

export const addDocumentToKnowledgeBase = async (file, userId) => {
  const document = await KnowledgeDocument.create({ userId, name: file.originalname, mimeType: file.mimetype, collectionName: collectionForUser(userId) });
  const docs = await splitter.createDocuments([await readText(file)], [{ source: file.originalname, documentId: String(document._id) }]);
  await QdrantVectorStore.fromDocuments(docs, embeddings, { url: process.env.QDRANT_URL, apiKey: process.env.QDRANT_API_KEY, collectionName: document.collectionName });
  document.chunks = docs.length;
  await document.save();
  return document;
};

export const getKnowledgeVectorStore = (userId) => QdrantVectorStore.fromExistingCollection(embeddings, { url: process.env.QDRANT_URL, apiKey: process.env.QDRANT_API_KEY, collectionName: collectionForUser(userId) });

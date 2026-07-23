import fs from "fs";
import { QdrantVectorStore } from "@langchain/qdrant";
import KnowledgeDocument from "../models/knowledgeDocument.model.js";
import { addDocumentToKnowledgeBase, collectionForUser } from "../utils/knowledgeBase.js";

const currentUser = (req) => req.headers["x-user-id"];

export const uploadKnowledgeDocuments = async (req, res, next) => {
  try {
    const documents = [];
    for (const file of req.files || []) {
      try { documents.push(await addDocumentToKnowledgeBase(file, currentUser(req))); }
      finally { if (fs.existsSync(file.path)) fs.unlinkSync(file.path); }
    }
    res.status(201).json({ success: true, documents });
  } catch (error) { next(error); }
};

export const listKnowledgeDocuments = async (req, res, next) => {
  try { res.json(await KnowledgeDocument.find({ userId: currentUser(req) }).sort({ createdAt: -1 })); }
  catch (error) { next(error); }
};

export const deleteKnowledgeDocument = async (req, res, next) => {
  try {
    const document = await KnowledgeDocument.findOneAndDelete({ _id: req.params.id, userId: currentUser(req) });
    if (!document) return res.status(404).json({ message: "Document not found" });
    if (!await KnowledgeDocument.exists({ userId: currentUser(req) })) await QdrantVectorStore.deleteCollection(collectionForUser(currentUser(req))).catch(() => {});
    res.json({ success: true });
  } catch (error) { next(error); }
};

import express from "express";
import { chat, streamChat } from "../controllers/agent.controller.js";
import multer from "../config/multer.js";
import { uploadKnowledgeDocuments, listKnowledgeDocuments, deleteKnowledgeDocument } from "../controllers/knowledgeBase.controller.js";



const router =
express.Router();

router.post(
 "/chat",
 multer.single("file"),
 chat
);

router.post(
 "/chat/stream",
 multer.single("file"),
 streamChat
);

router.post("/kb/upload", multer.array("files", 10), uploadKnowledgeDocuments);
router.get("/kb", listKnowledgeDocuments);
router.delete("/kb/:id", deleteKnowledgeDocument);

export default router;

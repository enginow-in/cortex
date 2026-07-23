import express from "express";
import { chat, streamChat } from "../controllers/agent.controller.js";
import multer from "../config/multer.js";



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

export default router;

import express from "express";
import { chat } from "../controllers/agent.controller.js";
import multer from "../config/multer.js";
import { executeMockApi } from "../controllers/mockApi.controller.js";



const router =
express.Router();

router.post(
 "/chat",
 multer.single("file"),
 chat
);

router.post("/mock-api/execute", executeMockApi);

export default router;

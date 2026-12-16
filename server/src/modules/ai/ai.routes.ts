import { Router } from "express";
import { aiStoreController } from "./ai.controller.js";
import { requireAuth } from "../../middleware/auth.js";

const router = Router();

// Protect all AI Store Generator routes with user authentication
router.use(requireAuth);

// Store generation endpoints (supports both new /generate-store and legacy /generate)
router.post(["/generate-store", "/generate"], (req, res, next) =>
  aiStoreController.generateStore(req, res, next)
);

// Store conversational modification endpoints (supports /customize-store, /edit-store and /modify)
router.post(["/customize-store", "/edit-store", "/modify"], (req, res, next) =>
  aiStoreController.modifyStore(req, res, next)
);

// Save draft or publish store live to database
router.post("/save", (req, res, next) =>
  aiStoreController.saveOrPublish(req, res, next)
);

// AI Conversation history for stores (supports both /conversations and /conversations/:storeId)
router.get(["/conversations/:storeId", "/conversations"], (req, res, next) =>
  aiStoreController.getConversations(req, res, next)
);

// Add AI conversation message
router.post("/conversations", (req, res, next) =>
  aiStoreController.addConversationMessage(req, res, next)
);

// AI Usage and rate limiting metrics
router.get("/usage", (req, res, next) =>
  aiStoreController.getUsage(req, res, next)
);

export default router;

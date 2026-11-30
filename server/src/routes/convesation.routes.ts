/** @file Declares authenticated endpoints for conversation messaging. */
import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import { handleMessage } from "../controllers/conversation.controller.js";
import { conversationValidator } from "../validations/conversation.validation.js";

const router = Router();

/**
 * Submits a message and streams the assistant response.
 * @route POST /api/conversation
 * @access private
 */
router.post("/", authMiddleware, conversationValidator, handleMessage);

export default router;

/** @file Declares authenticated endpoints for conversation messaging. */
import { Router } from "express";
import authMiddleware from "../middlewares/auth.middleware.js";
import {
  getAllConversations,
  getConversationMessages,
  handleMessage,
} from "../controllers/conversation.controller.js";
import {
  conversationValidator,
  getMessagesValidator,
} from "../validations/conversation.validation.js";

const router = Router();

/**
 * Submits a message and streams the assistant response.
 * @route POST /api/conversation
 * @access private
 */
router.post("/", authMiddleware, conversationValidator, handleMessage);

/**
 * Lists conversations belonging to the authenticated user.
 * @route GET /api/conversation
 * @access private
 */
router.get("/", authMiddleware, getAllConversations);

/**
 * Lists messages from a conversation owned by the authenticated user.
 * @route GET /api/conversation/messages/:conversationId
 * @access private
 */
router.get(
  "/messages/:conversationId",
  authMiddleware,
  getMessagesValidator,
  getConversationMessages,
);
export default router;

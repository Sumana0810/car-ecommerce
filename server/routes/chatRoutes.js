import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  getOrCreateConversation,
  getUserConversations,
  getMessages,
  sendMessage,
  getUnreadCount,
} from "../controllers/chatController.js";

const router = express.Router();

// All routes are protected
router.use(protect);

// Get all conversations for logged-in user
router.get("/conversations", getUserConversations);

// Get or create conversation for a specific car
router.get("/conversations/car/:carId", getOrCreateConversation);

// Get messages for a conversation
router.get("/conversations/:conversationId/messages", getMessages);

// Send a message to a conversation
router.post("/conversations/:conversationId/messages", sendMessage);

// Get unread message count
router.get("/unread", getUnreadCount);

export default router;

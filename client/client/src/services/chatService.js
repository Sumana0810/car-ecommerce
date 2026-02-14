import { api } from "./api";

// Get all conversations for the logged-in user
export const getConversations = async () => {
  const response = await api.get("/api/chat/conversations");
  return response.data;
};

// Get or create a conversation for a specific car
export const getOrCreateConversation = async (carId) => {
  const response = await api.get(`/api/chat/conversations/car/${carId}`);
  return response.data;
};

// Get messages for a conversation
export const getMessages = async (conversationId) => {
  const response = await api.get(`/api/chat/conversations/${conversationId}/messages`);
  return response.data;
};

// Send a message (REST fallback, prefer socket for real-time)
export const sendMessage = async (conversationId, text) => {
  const response = await api.post(`/api/chat/conversations/${conversationId}/messages`, { text });
  return response.data;
};

// Get unread message count
export const getUnreadCount = async () => {
  const response = await api.get("/api/chat/unread");
  return response.data;
};

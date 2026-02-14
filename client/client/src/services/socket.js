import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:4000";

class SocketService {
  socket = null;

  connect() {
    const token = localStorage.getItem("token");

    if (!token) {
      console.log("No token found, socket not connected");
      return null;
    }

    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    this.socket.on("connect", () => {
      console.log("Socket connected:", this.socket.id);
    });

    this.socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    this.socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket() {
    if (!this.socket || !this.socket.connected) {
      return this.connect();
    }
    return this.socket;
  }

  // Emit user online status
  emitUserOnline(userData) {
    const socket = this.getSocket();
    if (socket) {
      socket.emit("user_online", userData);
    }
  }

  // Join a conversation room
  joinConversation(conversationId) {
    const socket = this.getSocket();
    if (socket) {
      socket.emit("join_conversation", conversationId);
    }
  }

  // Leave a conversation room
  leaveConversation(conversationId) {
    const socket = this.getSocket();
    if (socket) {
      socket.emit("leave_conversation", conversationId);
    }
  }

  // Send a message
  sendMessage(conversationId, text) {
    const socket = this.getSocket();
    if (socket) {
      socket.emit("send_message", { conversationId, text });
    }
  }

  // Typing indicators
  startTyping(conversationId) {
    const socket = this.getSocket();
    if (socket) {
      socket.emit("typing_start", { conversationId });
    }
  }

  stopTyping(conversationId) {
    const socket = this.getSocket();
    if (socket) {
      socket.emit("typing_stop", { conversationId });
    }
  }

  // Event listeners
  onReceiveMessage(callback) {
    const socket = this.getSocket();
    if (socket) {
      socket.on("receive_message", callback);
    }
  }

  onNewMessageNotification(callback) {
    const socket = this.getSocket();
    if (socket) {
      socket.on("new_message_notification", callback);
    }
  }

  onUserTyping(callback) {
    const socket = this.getSocket();
    if (socket) {
      socket.on("user_typing", callback);
    }
  }

  onUserStoppedTyping(callback) {
    const socket = this.getSocket();
    if (socket) {
      socket.on("user_stopped_typing", callback);
    }
  }

  onUsersOnline(callback) {
    const socket = this.getSocket();
    if (socket) {
      socket.on("users_online", callback);
    }
  }

  // Remove listeners
  offReceiveMessage() {
    if (this.socket) {
      this.socket.off("receive_message");
    }
  }

  offNewMessageNotification() {
    if (this.socket) {
      this.socket.off("new_message_notification");
    }
  }

  offUserTyping() {
    if (this.socket) {
      this.socket.off("user_typing");
    }
  }

  offUserStoppedTyping() {
    if (this.socket) {
      this.socket.off("user_stopped_typing");
    }
  }
}

const socketService = new SocketService();
export default socketService;

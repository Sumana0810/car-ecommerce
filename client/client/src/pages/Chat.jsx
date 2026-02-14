import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import socketService from "../services/socket";
import { getMessages, getOrCreateConversation } from "../services/chatService";

function Chat() {
  const { carId } = useParams();
  const navigate = useNavigate();
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const conversationRef = useRef(null);

  const token = localStorage.getItem("token");
  const currentUserId = token ? JSON.parse(atob(token.split('.')[1])).id : null;

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const initChat = async () => {
      try {
        setLoading(true);
        // Get or create conversation
        const convData = await getOrCreateConversation(carId);
        setConversation(convData.conversation);
        conversationRef.current = convData.conversation;

        // Get existing messages
        const msgData = await getMessages(convData.conversation._id);
        setMessages(msgData.messages || []);

        // Connect socket and join room
        socketService.connect();
        socketService.joinConversation(convData.conversation._id);

        // Listen for new messages
        socketService.onReceiveMessage((newMessage) => {
          setMessages((prev) => [...prev, newMessage]);
        });

        // Listen for typing indicators
        socketService.onUserTyping((data) => {
          if (data.conversationId === convData.conversation._id) {
            setIsTyping(true);
          }
        });

        socketService.onUserStoppedTyping((data) => {
          if (data.conversationId === convData.conversation._id) {
            setIsTyping(false);
          }
        });
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load chat");
      } finally {
        setLoading(false);
      }
    };

    initChat();

    return () => {
      if (conversationRef.current) {
        socketService.leaveConversation(conversationRef.current._id);
      }
      socketService.offReceiveMessage();
      socketService.offUserTyping();
      socketService.offUserStoppedTyping();
    };
  }, [carId, token, navigate]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleTyping = (e) => {
    setMessage(e.target.value);

    if (conversation) {
      socketService.startTyping(conversation._id);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      typingTimeoutRef.current = setTimeout(() => {
        socketService.stopTyping(conversation._id);
      }, 1000);
    }
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !conversation) return;

    socketService.sendMessage(conversation._id, message.trim());
    socketService.stopTyping(conversation._id);
    setMessage("");
  };

  const getOtherUser = () => {
    if (!conversation) return null;
    return conversation.buyer._id === currentUserId
      ? conversation.seller
      : conversation.buyer;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Unable to Load Chat</h2>
          <p className="text-slate-600 mb-6">{error}</p>
          <Link to="/" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-medium">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const otherUser = getOtherUser();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="bg-white rounded-t-2xl shadow-lg border-b border-slate-100">
          <div className="p-4 flex items-center gap-4">
            <Link to={`/cars/${carId}`} className="p-2 hover:bg-slate-100 rounded-xl transition">
              <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </Link>

            {conversation?.car && (
              <div className="flex items-center gap-3 flex-1">
                <img
                  src={conversation.car.images?.[0] || "https://via.placeholder.com/60"}
                  alt={conversation.car.tittle}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-slate-800 truncate">{conversation.car.tittle}</h2>
                  <p className="text-sm text-slate-500">
                    Chatting with <span className="font-medium text-blue-600">{otherUser?.name}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold text-emerald-600">${conversation.car.price?.toLocaleString()}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Messages */}
        <div className="bg-white shadow-lg h-[60vh] overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500">
              <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-4">
                <svg className="w-10 h-10 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <p className="text-lg font-medium">Start the conversation</p>
              <p className="text-sm">Send a message to {otherUser?.name}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, index) => {
                const isOwn = msg.sender._id === currentUserId || msg.sender === currentUserId;
                return (
                  <div key={msg._id || index} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[70%] ${isOwn ? "order-2" : "order-1"}`}>
                      <div
                        className={`px-4 py-3 rounded-2xl ${
                          isOwn
                            ? "bg-blue-600 text-white rounded-br-md"
                            : "bg-slate-100 text-slate-800 rounded-bl-md"
                        }`}
                      >
                        <p className="break-words">{msg.text}</p>
                      </div>
                      <p className={`text-xs mt-1 text-slate-400 ${isOwn ? "text-right" : "text-left"}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-100 px-4 py-3 rounded-2xl rounded-bl-md">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></span>
                      <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="bg-white rounded-b-2xl shadow-lg p-4 border-t border-slate-100">
          <div className="flex gap-3">
            <input
              type="text"
              value={message}
              onChange={handleTyping}
              placeholder="Type your message..."
              className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            />
            <button
              type="submit"
              disabled={!message.trim()}
              className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium flex items-center gap-2"
            >
              <span>Send</span>
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Chat;

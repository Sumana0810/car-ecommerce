import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getConversations } from "../services/chatService";
import socketService from "../services/socket";

function Messages() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("token");
  const currentUserId = token ? JSON.parse(atob(token.split('.')[1])).id : null;

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const fetchConversations = async () => {
      try {
        const data = await getConversations();
        setConversations(data.conversations || []);
      } catch (err) {
        console.error("Failed to load conversations:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();

    // Connect socket for real-time updates
    socketService.connect();
    socketService.onNewMessageNotification((data) => {
      // Refresh conversations when new message arrives
      fetchConversations();
    });

    return () => {
      socketService.offNewMessageNotification();
    };
  }, [token, navigate]);

  const getOtherUser = (conv) => {
    return conv.buyer._id === currentUserId ? conv.seller : conv.buyer;
  };

  const formatTime = (date) => {
    const now = new Date();
    const msgDate = new Date(date);
    const diffDays = Math.floor((now - msgDate) / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return msgDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return "Yesterday";
    } else if (diffDays < 7) {
      return msgDate.toLocaleDateString([], { weekday: 'short' });
    }
    return msgDate.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Messages</h1>
          <p className="text-slate-600 mt-1">Your conversations with buyers and sellers</p>
        </div>

        {conversations.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
            <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-12 h-12 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-slate-800 mb-2">No conversations yet</h2>
            <p className="text-slate-500 mb-6">Start chatting with sellers by viewing car listings</p>
            <Link
              to="/"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition font-medium"
            >
              Browse Cars
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-lg overflow-hidden divide-y divide-slate-100">
            {conversations.map((conv) => {
              const otherUser = getOtherUser(conv);
              const isSeller = conv.seller._id === currentUserId;

              return (
                <Link
                  key={conv._id}
                  to={`/chat/${conv.car._id}`}
                  className="flex items-center gap-4 p-4 hover:bg-slate-50 transition"
                >
                  {/* Car Image */}
                  <div className="relative">
                    <img
                      src={conv.car.images?.[0] || "https://via.placeholder.com/80"}
                      alt={conv.car.tittle}
                      className="w-16 h-16 rounded-xl object-cover"
                    />
                    {conv.car.sold && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
                        Sold
                      </span>
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-slate-800 truncate">{conv.car.tittle}</h3>
                      <span className="text-xs text-slate-400 whitespace-nowrap">
                        {formatTime(conv.lastMessageAt)}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 truncate">
                      <span className={`inline-block px-2 py-0.5 rounded text-xs mr-2 ${isSeller ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'}`}>
                        {isSeller ? 'Selling' : 'Buying'}
                      </span>
                      {otherUser.name}
                    </p>
                    {conv.lastMessage && (
                      <p className="text-sm text-slate-600 truncate mt-1">{conv.lastMessage}</p>
                    )}
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    <p className="font-bold text-emerald-600">${conv.car.price?.toLocaleString()}</p>
                  </div>

                  {/* Arrow */}
                  <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Messages;

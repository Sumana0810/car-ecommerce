import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMyOrders, getSellerOrders, getAllOrders, updateOrderStatus } from "../services/orderService";

const Orders = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("purchases");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("token");
  const userRole = token ? JSON.parse(atob(token.split('.')[1])).role : null;

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchOrders();
  }, [activeTab, token, navigate]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      let data;

      if (activeTab === "purchases") {
        data = await getMyOrders();
      } else if (activeTab === "sales") {
        data = await getSellerOrders();
      } else if (activeTab === "all" && userRole === "admin") {
        data = await getAllOrders();
      }

      setOrders(data?.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update order status");
    }
  };

  const statusColors = {
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    confirmed: "bg-blue-100 text-blue-700 border-blue-200",
    completed: "bg-emerald-100 text-emerald-700 border-emerald-200",
    cancelled: "bg-red-100 text-red-700 border-red-200",
  };

  const statusIcons = {
    pending: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    confirmed: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    completed: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
    cancelled: (
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Orders</h1>
          <p className="text-slate-500 mt-2">Manage your purchases and sales</p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-6">
          <div className="flex border-b border-slate-100">
            <button
              onClick={() => setActiveTab("purchases")}
              className={`flex-1 px-6 py-4 text-center font-medium transition ${
                activeTab === "purchases"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              My Purchases
            </button>
            <button
              onClick={() => setActiveTab("sales")}
              className={`flex-1 px-6 py-4 text-center font-medium transition ${
                activeTab === "sales"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-slate-500 hover:text-slate-700"
              }`}
            >
              My Sales
            </button>
            {userRole === "admin" && (
              <button
                onClick={() => setActiveTab("all")}
                className={`flex-1 px-6 py-4 text-center font-medium transition ${
                  activeTab === "all"
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                All Orders (Admin)
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="text-slate-600">Loading orders...</p>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl">
            {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-12 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-800 mb-2">No orders yet</h3>
            <p className="text-slate-500 mb-6">
              {activeTab === "purchases"
                ? "You haven't made any purchases yet."
                : "You haven't received any orders yet."}
            </p>
            <Link
              to="/"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-medium"
            >
              Browse Cars
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Car Image */}
                    <Link to={`/cars/${order.car?._id}`} className="flex-shrink-0">
                      <img
                        src={order.car?.images?.[0] || "https://via.placeholder.com/150"}
                        alt={order.car?.tittle}
                        className="w-full md:w-40 h-32 object-cover rounded-xl"
                      />
                    </Link>

                    {/* Order Details */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
                        <div>
                          <Link
                            to={`/cars/${order.car?._id}`}
                            className="text-lg font-semibold text-slate-800 hover:text-blue-600 transition"
                          >
                            {order.car?.tittle}
                          </Link>
                          <p className="text-sm text-slate-500">
                            {order.car?.brand} {order.car?.model} - {order.car?.year}
                          </p>
                        </div>
                        <span
                          className={`px-3 py-1.5 rounded-full text-sm font-medium border flex items-center gap-1.5 ${
                            statusColors[order.status]
                          }`}
                        >
                          {statusIcons[order.status]}
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                        <div>
                          <p className="text-slate-500">Price</p>
                          <p className="font-semibold text-emerald-600">${order.price?.toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Payment</p>
                          <p className="font-medium text-slate-800">
                            {order.paymentMethod?.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">
                            {activeTab === "purchases" ? "Seller" : "Buyer"}
                          </p>
                          <p className="font-medium text-slate-800">
                            {activeTab === "purchases" ? order.seller?.name : order.buyer?.name}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500">Date</p>
                          <p className="font-medium text-slate-800">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>

                      {/* Contact Info (for seller) */}
                      {activeTab === "sales" && (
                        <div className="bg-slate-50 rounded-lg p-3 mb-4">
                          <p className="text-xs text-slate-500 mb-1">Buyer Contact</p>
                          <p className="text-sm font-medium text-slate-800">{order.buyerPhone}</p>
                          <p className="text-sm text-slate-600">{order.buyerAddress}</p>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2">
                        {activeTab === "sales" && order.status === "pending" && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(order._id, "confirmed")}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                            >
                              Confirm Order
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(order._id, "cancelled")}
                              className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {activeTab === "sales" && order.status === "confirmed" && (
                          <button
                            onClick={() => handleStatusUpdate(order._id, "completed")}
                            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition text-sm font-medium"
                          >
                            Mark as Completed
                          </button>
                        )}
                        {activeTab === "purchases" && order.status === "pending" && (
                          <button
                            onClick={() => handleStatusUpdate(order._id, "cancelled")}
                            className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                          >
                            Cancel Order
                          </button>
                        )}
                        {order.car?._id && (
                          <Link
                            to={`/chat/${order.car._id}`}
                            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition text-sm font-medium"
                          >
                            Message
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;

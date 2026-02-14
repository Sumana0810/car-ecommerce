import { api } from "./api";

// Create a new order (buy a car)
export const createOrder = async (orderData) => {
  const response = await api.post("/api/orders", orderData);
  return response.data;
};

// Get my orders (as buyer)
export const getMyOrders = async () => {
  const response = await api.get("/api/orders/my-orders");
  return response.data;
};

// Get orders for my listings (as seller)
export const getSellerOrders = async () => {
  const response = await api.get("/api/orders/seller-orders");
  return response.data;
};

// Get all orders (admin only)
export const getAllOrders = async () => {
  const response = await api.get("/api/orders/all");
  return response.data;
};

// Get single order by ID
export const getOrderById = async (orderId) => {
  const response = await api.get(`/api/orders/${orderId}`);
  return response.data;
};

// Update order status
export const updateOrderStatus = async (orderId, status) => {
  const response = await api.patch(`/api/orders/${orderId}/status`, { status });
  return response.data;
};

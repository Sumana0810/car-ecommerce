import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import {
  createOrder,
  getMyOrders,
  getSellerOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/orderController.js";

const router = express.Router();

// All routes are protected
router.use(protect);

// Create a new order (buy a car)
router.post("/", createOrder);

// Get my orders (as buyer)
router.get("/my-orders", getMyOrders);

// Get orders for my listings (as seller)
router.get("/seller-orders", getSellerOrders);

// Get all orders (admin only)
router.get("/all", getAllOrders);

// Get single order
router.get("/:orderId", getOrderById);

// Update order status
router.patch("/:orderId/status", updateOrderStatus);

export default router;

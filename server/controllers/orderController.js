    import Order from "../models/Order.js";
    import Car from "../models/Car.js";

    // Create a new order (buy a car)
    export const createOrder = async (req, res) => {
    try {
        const { carId, paymentMethod, buyerPhone, buyerAddress, notes } = req.body;
        const buyerId = req.user._id;

        // Find the car
        const car = await Car.findById(carId);
        if (!car) {
        return res.status(404).json({ success: false, message: "Car not found" });
        }

        // Check if car is already sold
        if (car.sold) {
        return res.status(400).json({ success: false, message: "This car has already been sold" });
        }

        // Can't buy your own car
        if (car.owner.toString() === buyerId.toString()) {
        return res.status(400).json({ success: false, message: "You cannot buy your own car" });
        }

        // Check if there's already a pending order for this car by this buyer
        const existingOrder = await Order.findOne({
        car: carId,
        buyer: buyerId,
        status: { $in: ["pending", "confirmed"] },
        });

        if (existingOrder) {
        return res.status(400).json({
            success: false,
            message: "You already have a pending order for this car",
        });
        }

        // Create the order
        const order = await Order.create({
        car: carId,
        buyer: buyerId,
        seller: car.owner,
        price: car.price,
        paymentMethod,
        buyerPhone,
        buyerAddress,
        notes,
        });

        await order.populate([
        { path: "car", select: "tittle images price brand model year" },
        { path: "buyer", select: "name email" },
        { path: "seller", select: "name email" },
        ]);

        res.status(201).json({ success: true, order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Get orders for buyer (my purchases)
    export const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ buyer: req.user._id })
        .populate("car", "tittle images price brand model year location")
        .populate("seller", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Get orders for seller (cars sold)
    export const getSellerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ seller: req.user._id })
        .populate("car", "tittle images price brand model year location")
        .populate("buyer", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Get all orders (admin only)
    export const getAllOrders = async (req, res) => {
    try {
        const isAdmin = req.user.role === "admin";
        if (!isAdmin) {
        return res.status(403).json({ success: false, message: "Admin access required" });
        }

        const orders = await Order.find()
        .populate("car", "tittle images price brand model year location")
        .populate("buyer", "name email")
        .populate("seller", "name email")
        .sort({ createdAt: -1 });

        res.status(200).json({ success: true, orders });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Get single order
    export const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId)
        .populate("car", "tittle images price brand model year location mileage fuelType transmission color")
        .populate("buyer", "name email")
        .populate("seller", "name email");

        if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" });
        }

        // Check if user is buyer, seller, or admin
        const isAdmin = req.user.role === "admin";
        const isBuyer = order.buyer._id.toString() === req.user._id.toString();
        const isSeller = order.seller._id.toString() === req.user._id.toString();

        if (!isAdmin && !isBuyer && !isSeller) {
        return res.status(403).json({ success: false, message: "Unauthorized" });
        }

        res.status(200).json({ success: true, order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Update order status (seller confirms/completes, buyer/seller cancels)
    export const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findById(req.params.orderId);

        if (!order) {
        return res.status(404).json({ success: false, message: "Order not found" });
        }

        const isAdmin = req.user.role === "admin";
        const isBuyer = order.buyer.toString() === req.user._id.toString();
        const isSeller = order.seller.toString() === req.user._id.toString();

        if (!isAdmin && !isBuyer && !isSeller) {
        return res.status(403).json({ success: false, message: "Unauthorized" });
        }

        // Status transition rules
        if (status === "confirmed") {
        // Only seller or admin can confirm
        if (!isSeller && !isAdmin) {
            return res.status(403).json({ success: false, message: "Only seller can confirm order" });
        }
        if (order.status !== "pending") {
            return res.status(400).json({ success: false, message: "Can only confirm pending orders" });
        }
        order.confirmedAt = new Date();
        }

        if (status === "completed") {
        // Only seller or admin can complete
        if (!isSeller && !isAdmin) {
            return res.status(403).json({ success: false, message: "Only seller can complete order" });
        }
        if (order.status !== "confirmed") {
            return res.status(400).json({ success: false, message: "Can only complete confirmed orders" });
        }
        order.completedAt = new Date();

        // Mark the car as sold
        await Car.findByIdAndUpdate(order.car, { sold: true });
        }

        if (status === "cancelled") {
        // Buyer, seller, or admin can cancel
        if (order.status === "completed") {
            return res.status(400).json({ success: false, message: "Cannot cancel completed orders" });
        }
        }

        order.status = status;
        await order.save();

        await order.populate([
        { path: "car", select: "tittle images price brand model year" },
        { path: "buyer", select: "name email" },
        { path: "seller", select: "name email" },
        ]);

        res.status(200).json({ success: true, order });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

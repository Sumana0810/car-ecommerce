    import Conversation from "../models/Conversation.js";
    import Message from "../models/Message.js";
    import Car from "../models/Car.js";

    // Get or create conversation for a car
    export const getOrCreateConversation = async (req, res) => {
    try {
        const { carId } = req.params;
        const buyerId = req.user._id;

        const car = await Car.findById(carId);
        if (!car) {
        return res.status(404).json({ success: false, message: "Car not found" });
        }

        // Can't message your own listing
        if (car.owner.toString() === buyerId.toString()) {
        return res.status(400).json({
            success: false,
            message: "You cannot message your own listing"
        });
        }

        let conversation = await Conversation.findOne({
        car: carId,
        buyer: buyerId,
        });

        if (!conversation) {
        conversation = await Conversation.create({
            car: carId,
            buyer: buyerId,
            seller: car.owner,
        });
        }

        await conversation.populate([
        { path: "car", select: "tittle images price" },
        { path: "buyer", select: "name email" },
        { path: "seller", select: "name email" },
        ]);

        res.status(200).json({ success: true, conversation });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Get all conversations for a user (as buyer or seller) - Admin can see all
    export const getUserConversations = async (req, res) => {
    try {
        const userId = req.user._id;
        const isAdmin = req.user.role === "admin";

        // Admin can see all conversations
        const query = isAdmin
        ? {}
        : { $or: [{ buyer: userId }, { seller: userId }] };

        const conversations = await Conversation.find(query)
        .populate("car", "tittle images price sold")
        .populate("buyer", "name email")
        .populate("seller", "name email")
        .sort({ lastMessageAt: -1 });

        res.status(200).json({ success: true, conversations });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Get messages for a conversation - Admin can access all
    export const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const userId = req.user._id;
        const isAdmin = req.user.role === "admin";

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
        return res.status(404).json({
            success: false,
            message: "Conversation not found"
        });
        }

        // Check if user is part of conversation (admin bypasses this)
        if (
        !isAdmin &&
        conversation.buyer.toString() !== userId.toString() &&
        conversation.seller.toString() !== userId.toString()
        ) {
        return res.status(403).json({
            success: false,
            message: "Unauthorized"
        });
        }

        const messages = await Message.find({ conversation: conversationId })
        .populate("sender", "name email")
        .sort({ createdAt: 1 });

        // Mark messages as read (only for non-admin participants)
        if (!isAdmin) {
        await Message.updateMany(
            {
            conversation: conversationId,
            sender: { $ne: userId },
            read: false
            },
            { read: true }
        );
        }

        res.status(200).json({ success: true, messages });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Send a message
    export const sendMessage = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { text } = req.body;
        const senderId = req.user._id;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
        return res.status(404).json({
            success: false,
            message: "Conversation not found"
        });
        }

        // Check if user is part of conversation
        if (
        conversation.buyer.toString() !== senderId.toString() &&
        conversation.seller.toString() !== senderId.toString()
        ) {
        return res.status(403).json({
            success: false,
            message: "Unauthorized"
        });
        }

        const message = await Message.create({
        conversation: conversationId,
        sender: senderId,
        text,
        });

        // Update conversation's last message
        conversation.lastMessage = text;
        conversation.lastMessageAt = new Date();
        await conversation.save();

        await message.populate("sender", "name email");

        res.status(201).json({ success: true, message });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

    // Get unread message count
    export const getUnreadCount = async (req, res) => {
    try {
        const userId = req.user._id;

        const conversations = await Conversation.find({
        $or: [{ buyer: userId }, { seller: userId }],
        });

        const conversationIds = conversations.map(c => c._id);

        const unreadCount = await Message.countDocuments({
        conversation: { $in: conversationIds },
        sender: { $ne: userId },
        read: false,
        });

        res.status(200).json({ success: true, unreadCount });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
    };

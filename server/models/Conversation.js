    import mongoose from "mongoose";

    const conversationSchema = new mongoose.Schema(
    {
        car: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Car",
        required: true,
        },
        buyer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        },
        seller: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        },
        lastMessage: {
        type: String,
        default: "",
        },
        lastMessageAt: {
        type: Date,
        default: Date.now,
        },
    },
    {
        timestamps: true,
    }
    );

    // Ensure unique conversation per car-buyer pair
    conversationSchema.index({ car: 1, buyer: 1 }, { unique: true });

    const Conversation = mongoose.model("Conversation", conversationSchema);
    export default Conversation;

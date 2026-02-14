    import mongoose from "mongoose";

    const orderSchema = new mongoose.Schema(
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
        price: {
        type: Number,
        required: true,
        },
        status: {
        type: String,
        enum: ["pending", "confirmed", "completed", "cancelled"],
        default: "pending",
        },
        paymentMethod: {
        type: String,
        enum: ["cash", "bank_transfer", "financing"],
        default: "cash",
        },
        buyerPhone: {
        type: String,
        required: true,
        },
        buyerAddress: {
        type: String,
        required: true,
        },
        notes: {
        type: String,
        },
        confirmedAt: {
        type: Date,
        },
        completedAt: {
        type: Date,
        },
    },
    { timestamps: true }
    );

    export default mongoose.model("Order", orderSchema);

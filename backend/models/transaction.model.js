import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
    {
        sender: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        amount: { type: Number, required: true, min: 1 },
        paymentMethod: { type: String, enum: ["UPI", "Card", "Bank Transfer"], required: true },
        status: { type: String, enum: ["Success", "Failed"], default: "Success" },
        timestamp: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);
export default Transaction;

import Transaction from "../models/transactionModel.js";
import User from "../models/userModel.js";

// 🔹 Process Payment & Log Transaction
export const processPayment = async (req, res) => {
    const { senderId, receiverId, amount, paymentMethod } = req.body;

    try {
        // Validate sender & receiver
        const sender = await User.findById(senderId);
        const receiver = await User.findById(receiverId);
        if (!sender || !receiver) {
            return res.status(404).json({ success: false, message: "User not found" });
        }

        if (receiver.role !== "NGO") {
            return res.status(400).json({ success: false, message: "Payments can only be made to NGOs." });
        }

        if (sender.role === "NGO") {
            return res.status(400).json({ success: false, message: "NGOs cannot make payments." });
        }

        // 🔹 Save Transaction Record
        const newTransaction = new Transaction({
            sender: sender._id,
            receiver: receiver._id,
            amount,
            paymentMethod,
            status: "Success",
        });

        await newTransaction.save();

        res.status(200).json({ success: true, message: "Payment successful", transaction: newTransaction });

    } catch (error) {
        console.error("Payment Error:", error);
        res.status(500).json({ success: false, message: "Payment processing failed" });
    }
};

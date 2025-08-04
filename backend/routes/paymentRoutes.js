import express from "express";
import Stripe from "stripe";
import User from "../models/user.model.js";  
import dotenv from "dotenv";

dotenv.config();
const router = express.Router();
const stripeClient = Stripe(process.env.STRIPE_SECRET_KEY);

router.post("/pay", async (req, res) => {
  try {
    const { senderId, receiverId, amount } = req.body;

    const sender = await User.findById(senderId);
    const receiver = await User.findById(receiverId);

    if (!sender || !receiver) {
      return res.status(400).json({ error: "Invalid users." });
    }

    if (sender.role === "NGO" || receiver.role !== "NGO") {
      return res.status(403).json({ error: "Invalid payment flow." });
    }

    const paymentIntent = await stripeClient.paymentIntents.create({
      amount: amount * 100, // Convert to cents
      currency: "usd",
      payment_method_types: ["card"],
      metadata: {
        senderId,
        receiverId,
      },
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Payment error:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

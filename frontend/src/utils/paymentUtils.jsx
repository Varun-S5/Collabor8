import axios from "axios";

export const initiatePayment = async (sender, receiver,amount) => {
  try {
    const response = await axios.post(
      "http://localhost:5000/api/v1/payments/pay", // ✅ Ensure correct backend URL
      {
        senderId: sender._id,
        receiverId: receiver._id,
        amount, // Example amount, can be dynamic
      }
    );

    if (response.data.clientSecret) {
      return { success: true };
    }
    return { success: false };
  } catch (error) {
    console.error("Payment initiation error:", error);
    return { success: false };
  }
};


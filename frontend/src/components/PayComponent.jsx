// import { useState } from "react";
// import { CreditCard, X } from "lucide-react";
// import toast from "react-hot-toast";
// import { initiatePayment } from "../utils/paymentUtils";
// import { useChatStore } from "../store/useChatStore";
// import { useAuthStore } from "../store/useAuthStore";

// const PaymentComponent = ({ onClose }) => {  
//   const { selectedUser } = useChatStore();
//   const { curUser } = useAuthStore();
//   const [amount, setAmount] = useState("");

//   const handlePayment = async () => {
//     const paymentAmount = parseFloat(amount);
//     if (!paymentAmount || paymentAmount <= 0) {
//       toast.error("Please enter a valid amount.");
//       return;
//     }

//     if (selectedUser.role !== "NGO") {
//       toast.error("Payments can only be made to NGOs.");
//       return;
//     }
//     if (curUser.role === "NGO") {
//       toast.error("NGOs cannot make payments.");
//       return;
//     }

//     try {
//       const response = await initiatePayment(curUser, selectedUser, paymentAmount);
//       if (response.success) {
//         toast.success("Payment successful!");
//         onClose();
//       } else {
//         toast.error("Payment failed.");
//       }
//     } catch (error) {
//       console.error("Payment error:", error);
//       toast.error("Error processing payment.");
//     }
//   };

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
//       <div className="p-6 bg-white bg-opacity-90 shadow-2xl rounded-2xl w-96 relative transition-transform transform scale-100 hover:scale-[1.02]">
//         {/* Close Button */}
//         <button 
//           className="absolute top-3 right-3 text-gray-600 hover:text-red-500 transition"
//           onClick={onClose}
//         >
//           <X size={22} />
//         </button>

//         <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
//           💸 Send a Donation
//         </h2>

//         {/* Amount Input */}
//         <div className="relative">
//           <input
//             type="number"
//             value={amount}
//             onChange={(e) => setAmount(e.target.value)}
//             placeholder="Enter amount (₹)"
//             className="w-full p-3 pl-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
//           />
//           <span className="absolute left-3 top-3 text-gray-500">₹</span>
//         </div>

//         {/* Preset Amounts in INR */}
//         <div className="mt-4 flex gap-3 justify-center">
//           {[100, 250, 500, 1000].map((preset) => (
//             <button
//               key={preset}
//               onClick={() => setAmount(preset)}
//               className="px-4 py-2 bg-blue-100 text-blue-700 font-medium rounded-lg hover:bg-blue-200 transition"
//             >
//               ₹{preset}
//             </button>
//           ))}
//         </div>

//         {/* Pay Now Button */}
//         <button
//           onClick={handlePayment}
//           className="mt-6 flex items-center justify-center w-full p-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-all"
//         >
//           <CreditCard className="mr-2" size={20} />
//           Pay ₹{amount || "0"}
//         </button>

//         {/* Cancel Button */}
//         <button
//           onClick={onClose}
//           className="mt-3 w-full p-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-all"
//         >
//           Cancel
//         </button>
//       </div>
//     </div>
//   );
// };

// export default PaymentComponent;

// import { useState } from "react";
// import { X } from "lucide-react";
// import { loadStripe } from "@stripe/stripe-js";
// import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
// import toast from "react-hot-toast";
// import axios from "axios";

// const stripePromise = loadStripe("your-publishable-key"); // 🔹 Replace with your actual Stripe publishable key

// const PaymentComponent = ({ onClose }) => {  
//   return (
//     <Elements stripe={stripePromise}>
//       <PaymentForm onClose={onClose} />
//     </Elements>
//   );
// };

// const PaymentForm = ({ onClose }) => {
//   const stripe = useStripe();
//   const elements = useElements();
//   const [amount, setAmount] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handlePayment = async (e) => {
//     e.preventDefault();

//     if (!stripe || !elements) {
//       toast.error("Stripe is not loaded yet.");
//       return;
//     }

//     const paymentAmount = parseFloat(amount);
//     if (!paymentAmount || paymentAmount <= 0) {
//       toast.error("Please enter a valid amount.");
//       return;
//     }

//     try {
//       setLoading(true);
//       const { data } = await axios.post("http://localhost:5000/create-payment-intent", {
//         amount: paymentAmount * 100, // Convert to cents
//       });

//       const result = await stripe.confirmCardPayment(data.clientSecret, {
//         payment_method: {
//           card: elements.getElement(CardElement),
//         },
//       });

//       if (result.error) {
//         toast.error(result.error.message);
//       } else if (result.paymentIntent.status === "succeeded") {
//         toast.success("Payment successful!");
//         onClose();
//       }
//     } catch (error) {
//       console.error("Payment error:", error);
//       toast.error("Error processing payment.");
//     }

//     setLoading(false);
//   };

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
//       <div className="p-6 bg-white bg-opacity-90 shadow-2xl rounded-2xl w-96 relative">
//         {/* Close Button */}
//         <button 
//           className="absolute top-3 right-3 text-gray-600 hover:text-red-500 transition"
//           onClick={onClose}
//         >
//           <X size={22} />
//         </button>

//         <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">
//           💳 Enter Payment Details
//         </h2>

//         {/* Amount Input */}
//         <div className="relative mb-4">
//           <input
//             type="number"
//             value={amount}
//             onChange={(e) => setAmount(e.target.value)}
//             placeholder="Enter amount (₹)"
//             className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
//           />
//         </div>

//         {/* Card Details Input */}
//         <div className="p-3 border border-gray-300 rounded-lg mb-4">
//           <CardElement />
//         </div>

//         {/* Pay Now Button */}
//         <button
//           onClick={handlePayment}
//           className="w-full p-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-all"
//           disabled={loading}
//         >
//           {loading ? "Processing..." : `Pay ₹${amount || "0"}`}
//         </button>

//         {/* Cancel Button */}
//         <button
//           onClick={onClose}
//           className="mt-3 w-full p-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-all"
//         >
//           Cancel
//         </button>
//       </div>
//     </div>
//   );
// };

// export default PaymentComponent;

// import { useState } from "react";
// import { CreditCard, X } from "lucide-react";
// import toast from "react-hot-toast";
// import axios from "axios"; // Import axios for API requests
// import { useChatStore } from "../store/useChatStore";
// import { useAuthStore } from "../store/useAuthStore";
// import { initiatePayment } from "../utils/paymentUtils";

// const PaymentComponent = ({ onClose }) => {  
//   const { selectedUser } = useChatStore();
//   const { curUser } = useAuthStore();
//   const [amount, setAmount] = useState("");
//   const [paymentMethod, setPaymentMethod] = useState("UPI");
//   const [accountDetails, setAccountDetails] = useState({ upiId: "", cardNumber: "", expiry: "", nameOnCard: "" });

//   const handlePayment = async () => {
//     const paymentAmount = parseFloat(amount);
//     if (!paymentAmount || paymentAmount <= 0) {
//       toast.error("Please enter a valid amount.");
//       return;
//     }

//     if (selectedUser.role !== "NGO") {
//       toast.error("Payments can only be made to NGOs.");
//       return;
//     }
//     if (curUser.role === "NGO") {
//       toast.error("NGOs cannot make payments.");
//       return;
//     }

//     try {
//             const response = await initiatePayment(curUser, selectedUser, paymentAmount);
//             if (response.success) {
//               toast.success("Payment successful!");
//               onClose();
//             } else {
//               toast.error("Payment failed.");
//             }
//           } catch (error) {
//             console.error("Payment error:", error);
//             toast.error("Error processing payment.");
//           }
//   };

//   return (
//     <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
//       <div className="p-6 bg-white bg-opacity-90 shadow-2xl rounded-2xl w-96 relative transition-transform transform scale-100 hover:scale-[1.02]">
//         <button className="absolute top-3 right-3 text-gray-600 hover:text-red-500 transition" onClick={onClose}>
//           <X size={22} />
//         </button>

//         <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">💸 Send a Donation</h2>

//         {/* Amount Input */}
//         <div className="relative">
//           <input
//             type="number"
//             value={amount}
//             onChange={(e) => setAmount(e.target.value)}
//             placeholder="Enter amount (₹)"
//             className="w-full p-3 pl-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
//           />
//           <span className="absolute left-3 top-3 text-gray-500">₹</span>
//         </div>

//         {/* Payment Method Selection */}
//         <div className="mt-4">
//           <label className="font-semibold text-gray-700">Payment Method:</label>
//           <select
//             className="w-full p-2 border border-gray-300 rounded-lg"
//             value={paymentMethod}
//             onChange={(e) => setPaymentMethod(e.target.value)}
//           >
//             <option value="UPI">UPI</option>
//             <option value="Card">Credit/Debit Card</option>
//             <option value="Bank Transfer">Bank Transfer</option>
//           </select>
//         </div>

//         {/* Payment Details (Show based on method) */}
//         {paymentMethod === "UPI" && (
//           <input
//             type="text"
//             placeholder="Enter UPI ID"
//             className="w-full p-2 mt-2 border border-gray-300 rounded-lg"
//             onChange={(e) => setAccountDetails({ ...accountDetails, upiId: e.target.value })}
//           />
//         )}

//         {paymentMethod === "Card" && (
//           <div className="mt-2 space-y-2">
//             <input
//               type="text"
//               placeholder="Card Number"
//               className="w-full p-2 border border-gray-300 rounded-lg"
//               onChange={(e) => setAccountDetails({ ...accountDetails, cardNumber: e.target.value })}
//             />
//             <input
//               type="text"
//               placeholder="Name on Card"
//               className="w-full p-2 border border-gray-300 rounded-lg"
//               onChange={(e) => setAccountDetails({ ...accountDetails, nameOnCard: e.target.value })}
//             />
//           </div>
//         )}

//         {/* Pay Now Button */}
//         <button
//           onClick={handlePayment}
//           className="mt-6 flex items-center justify-center w-full p-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-all"
//         >
//           <CreditCard className="mr-2" size={20} />
//           Pay ₹{amount || "0"}
//         </button>

//         {/* Cancel Button */}
//         <button
//           onClick={onClose}
//           className="mt-3 w-full p-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-all"
//         >
//           Cancel
//         </button>
//       </div>
//     </div>
//   );
// };

// export default PaymentComponent;


import { useState } from "react";
import { CreditCard, X, Banknote, Send } from "lucide-react";
import toast from "react-hot-toast";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { initiatePayment } from "../utils/paymentUtils";
import upiLogo from "../assets/upi.png"; // Example path, update accordingly

const PaymentComponent = ({ onClose }) => {
  const { selectedUser } = useChatStore();
  const { curUser } = useAuthStore();
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [accountDetails, setAccountDetails] = useState({
    upiId: "",
    cardNumber: "",
    expiry: "",
    nameOnCard: "",
    bankName: "",
    accountNumber: "",
    ifsc: ""
  });

  const handlePayment = async () => {
    const paymentAmount = parseFloat(amount);
    if (!paymentAmount || paymentAmount <= 0) {
      toast.error("Please enter a valid amount.");
      return;
    }
    if (selectedUser.role !== "NGO") {
      toast.error("Payments can only be made to NGOs.");
      return;
    }
    if (curUser.role === "NGO") {
      toast.error("NGOs cannot make payments.");
      return;
    }
    try {
      const response = await initiatePayment(curUser, selectedUser, paymentAmount);
      if (response.success) {
        toast.success("Payment successful!");
        onClose();
      } else {
        toast.error("Payment failed.");
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Error processing payment.");
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="p-6 bg-white bg-opacity-90 shadow-2xl rounded-2xl w-96 relative transition-transform transform scale-100 hover:scale-[1.02]">
        <button className="absolute top-3 right-3 text-gray-600 hover:text-red-500 transition" onClick={onClose}>
          <X size={22} />
        </button>

        <h2 className="text-2xl font-semibold text-gray-800 mb-4 text-center">💸 Send a Donation</h2>

        <div className="relative">
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount (₹)"
            className="w-full p-3 pl-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
          />
          <span className="absolute left-3 top-3 text-gray-500">₹</span>
        </div>

        <div className="mt-4">
          <label className="font-semibold text-gray-700">Payment Method:</label>
          <select
            className="w-full p-2 border border-gray-300 rounded-lg"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
          >
            <option value="UPI">UPI</option>
            <option value="Card">Credit/Debit Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
          </select>
        </div>

        {paymentMethod === "UPI" && (
          <div className="mt-2 flex items-center space-x-2">
            <img src={upiLogo} alt="UPI" className="w-8 h-8" />
            <input
              type="text"
              placeholder="Enter UPI ID"
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setAccountDetails({ ...accountDetails, upiId: e.target.value })}
            />
          </div>
        )}

        {paymentMethod === "Card" && (
          <div className="mt-2 space-y-2">
            <input
              type="text"
              placeholder="Card Number"
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setAccountDetails({ ...accountDetails, cardNumber: e.target.value })}
            />
            <input
              type="text"
              placeholder="Name on Card"
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setAccountDetails({ ...accountDetails, nameOnCard: e.target.value })}
            />
          </div>
        )}

        {paymentMethod === "Bank Transfer" && (
          <div className="mt-2 space-y-2">
            <input
              type="text"
              placeholder="Bank Name"
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setAccountDetails({ ...accountDetails, bankName: e.target.value })}
            />
            <input
              type="text"
              placeholder="Account Number"
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setAccountDetails({ ...accountDetails, accountNumber: e.target.value })}
            />
            <input
              type="text"
              placeholder="IFSC Code"
              className="w-full p-2 border border-gray-300 rounded-lg"
              onChange={(e) => setAccountDetails({ ...accountDetails, ifsc: e.target.value })}
            />
          </div>
        )}

        <button
          onClick={handlePayment}
          className="mt-6 flex items-center justify-center w-full p-3 bg-blue-600 text-white font-semibold rounded-lg shadow-lg hover:bg-blue-700 transition-all"
        >
          <Send className="mr-2" size={20} />
          Pay ₹{amount || "0"}
        </button>

        <button
          onClick={onClose}
          className="mt-3 w-full p-3 bg-gray-200 text-gray-700 font-medium rounded-lg hover:bg-gray-300 transition-all"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default PaymentComponent;
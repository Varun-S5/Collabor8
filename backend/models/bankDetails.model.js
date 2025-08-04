import mongoose from 'mongoose';

// Define a schema for bank details
const bankDetailsSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User'
  },
  bankName: {
    type: String,
    required: true
  },
  accountNumber: {
    type: String,
    required: true,
    unique: true
  },
  routingNumber: {
    type: String,
    required: true
  },
  accountType: {
    type: String,
    enum: ['savings', 'checking'],
    required: true
  }
}, {
  timestamps: true
});


const BankDetails = mongoose.model('BankDetails', bankDetailsSchema);

export default BankDetails;
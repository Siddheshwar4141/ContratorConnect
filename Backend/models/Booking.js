// models/Booking.js
import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema({
  contractorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Contractor",
    required: true,
  },
  userName: {
    type: String,
    required: true,
  },
  userPhone: {
    type: String,
    required: true,
  },
  alternatePhone: {
    type: String,
    default: "",
  },
  completeAddress: {
    type: String,
    required: true,
  },
  pincode: {
    type: String,
    required: true,
  },
  userMessage: {
    type: String,
    required: true,
  },
  photos: {
    type: [String], // array of filenames
    default: [],
  },
  status: {
    type: String,
    enum: ["pending", "accepted", "rejected", "completed"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// फक्त performance साठी index – UI ला फास्ट loading मिळेल
bookingSchema.index({ contractorId: 1, status: 1 });
bookingSchema.index({ createdAt: -1 }); // latest bookings first

export default mongoose.model("Booking", bookingSchema);
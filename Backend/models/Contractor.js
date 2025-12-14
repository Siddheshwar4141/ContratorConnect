// models/Contractor.js
import mongoose from "mongoose";

const contractorSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,           // ← एकच email एकदाच register होईल
    lowercase: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  contractorType: String,
  licenseNumber: String,
  aadhaar: String,
  experience: Number,
  description: String,
  isVerified: {
    type: Boolean,
    default: false,
  },

  // Local files (uploads folder)
  licenseFile: String,
  photo: String,

  // Cloudinary URLs (Backup + CDN)
  photoCloudinary: {
    type: String,
    default: "",
  },
  licenseCloudinary: {
    type: String,
    default: "",
  },

  // Status: pending → approved/rejected by admin
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },

  rating: {
    type: Number,
    default: 4.5,
    min: 0,
    max: 5,
  },

  createdAt: {
    type: Date,
    default: Date.now,
    index: true, // फास्ट सॉर्टिंग साठी
  },
});

// Indexes – खूप महत्वाचे (Dashboard ला 10x फास्ट loading)
contractorSchema.index({ email: 1 });           // Login / duplicate check
contractorSchema.index({ status: 1 });          // Admin panel साठी
contractorSchema.index({ category: 1 });        // Filter साठी
contractorSchema.index({ location: 1 });        // City-wise search साठी
contractorSchema.index({ createdAt: -1 });      // Latest first

export default mongoose.model("Contractor", contractorSchema);
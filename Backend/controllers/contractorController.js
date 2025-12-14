// controllers/contractorController.js
import Contractor from "../models/Contractor.js";
import Booking from "../models/Booking.js";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

// ==================== ADD CONTRACTOR (LOCAL + CLOUDINARY) ====================
export const addContractor = async (req, res) => {
  try {
    const data = req.body;

    const existing = await Contractor.findOne({ email: data.email });
    if (existing) return res.status(400).json({ success: false, message: "Email already registered!" });

    let photoCloudinary = "";
    let licenseCloudinary = "";

    // Profile Photo → Cloudinary
    if (req.files?.photo?.[0]) {
      const result = await cloudinary.uploader.upload(req.files.photo[0].path, {
        folder: "contractors/photos",
        resource_type: "image",
      });
      photoCloudinary = result.secure_url;
      fs.unlinkSync(req.files.photo[0].path); // local delete
    }

    // License File → Cloudinary
    if (req.files?.licenseFile?.[0]) {
      const result = await cloudinary.uploader.upload(req.files.licenseFile[0].path, {
        folder: "contractors/licenses",
        resource_type: "auto",
      });
      licenseCloudinary = result.secure_url;
      fs.unlinkSync(req.files.licenseFile[0].path); // local delete
    }

    const contractor = new Contractor({
      ...data,
      photoCloudinary,
      licenseCloudinary,
      status: "pending",
    });

    await contractor.save();

    res.status(201).json({
      success: true,
      message: "Contractor registered! Waiting for admin approval.",
      contractor,
    });
  } catch (err) {
    console.error("Add contractor error:", err);
    res.status(500).json({ success: false, message: err.message || "Server error" });
  }
};

// ==================== GET BY EMAIL ====================
export const getContractorByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    const contractor = await Contractor.findOne({ email }).select("-__v");

    if (!contractor) {
      return res.status(404).json({ success: false, message: "Contractor not found" });
    }

    res.json({ success: true, contractor });
  } catch (err) {
    console.error("Get contractor error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// getApprovedContractors → फक्त Cloudinary URL पाठव
export const getApprovedContractors = async (req, res) => {
  try {
    const contractors = await Contractor.find({ status: "verified" })
      .select("fullName contractorType category location description rating photoCloudinary")
      .sort({ createdAt: -1 });

    const formatted = contractors.map(c => ({
      ...c._doc,
      photo: c.photoCloudinary,
    }));

    res.json({ success: true, count: formatted.length, contractors: formatted });
  } catch (err) {
    res.status(500).json({ success: false });
  }
};

// ==================== PROTECTED: CONTRACTOR DASHBOARD ====================
export const getContractorDashboard = async (req, res) => {
  try {
    const contractorId = req.contractor._id;

    const contractor = await Contractor.findById(contractorId)
      .select("fullName email phone category photo rating");

    if (!contractor) {
      return res.status(404).json({ success: false, message: "Contractor not found" });
    }

    // Real bookings from DB
    const bookingRequests = await Booking.find({ contractorId })
      .sort({ createdAt: -1 })
      .limit(20);

    const totalBookings = await Booking.countDocuments({ contractorId });
    const pendingBookings = await Booking.countDocuments({ contractorId, status: "pending" });

    res.json({
      success: true,
      contractor,
      stats: {
        totalBookings,
        pendingBookings,
        earningsThisMonth: "₹42,800", // नंतर तू real calculate कर
        rating: contractor.rating || 4.8,
      },
      bookingRequests,
    });
  } catch (err) {
    console.error("Dashboard error:", err.message);
    res.status(500).json({ success: false, message: "Failed to load dashboard" });
  }
};

// ==================== ACCEPT BOOKING ====================
export const acceptBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const contractorId = req.contractor._id;

    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, contractorId },
      { status: "accepted" },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found or unauthorized" });
    }

    res.json({
      success: true,
      message: "Booking accepted successfully!",
      bookingId,
      status: "accepted",
    });
  } catch (err) {
    console.error("Accept booking error:", err);
    res.status(500).json({ success: false, message: "Failed to accept booking" });
  }
};

// ==================== REJECT BOOKING ====================
export const rejectBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const contractorId = req.contractor._id;

    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, contractorId },
      { status: "rejected" },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({ success: false, message: "Booking not found or unauthorized" });
    }

    res.json({
      success: true,
      message: "Booking rejected",
      bookingId,
      status: "rejected",
    });
  } catch (err) {
    console.error("Reject booking error:", err);
    res.status(500).json({ success: false, message: "Failed to reject booking" });
  }
};
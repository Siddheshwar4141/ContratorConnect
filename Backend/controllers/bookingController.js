// controllers/bookingController.js
import Booking from "../models/Booking.js";
import Contractor from "../models/Contractor.js";
import multer from "multer";
import cloudinary from "../config/cloudinary.js";
import fs from "fs";

const upload = multer({
  storage: multer.diskStorage({}), // फक्त temporary
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const extname = filetypes.test(file.originalname.toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) return cb(null, true);
    cb(new Error("फक्त JPG, PNG, WEBP allowed!"));
  },
});

export { upload };

export const createBooking = async (req, res) => {
  try {
    const { contractorId, userName, userPhone, alternatePhone = "", completeAddress, pincode, userMessage } = req.body;

    if (!contractorId || !userName || !userPhone || !completeAddress || !pincode || !userMessage) {
      return res.status(400).json({ success: false, message: "सर्व fields भरले पाहिजेत!" });
    }

    const contractor = await Contractor.findById(contractorId);
    if (!contractor || contractor.status !== "approved") {
      return res.status(400).json({ success: false, message: "Contractor उपलब्ध नाही!" });
    }

    // Upload photos to Cloudinary
    const photoUrls = [];
    if (req.files) {
      for (const file of req.files) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: "bookings/photos",
          resource_type: "image",
        });
        photoUrls.push(result.secure_url);
        fs.unlinkSync(file.path); // local delete
      }
    }

    const newBooking = new Booking({
      contractorId,
      userName,
      userPhone,
      alternatePhone,
      completeAddress,
      pincode,
      userMessage,
      photos: photoUrls, // फक्त Cloudinary URLs
      status: "pending",
    });

    await newBooking.save();

    res.status(201).json({
      success: true,
      message: "बुकिंग यशस्वी! कंत्राटदाराला कळवले.",
      booking: newBooking,
    });
  } catch (err) {
    console.error("Booking Error:", err);
    res.status(500).json({ success: false, message: "Server error", error: err.message });
  }
};
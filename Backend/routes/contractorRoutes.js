import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import protect from "../middleware/auth.js"; // ← हा नवीन import
import {
  addContractor,
  getContractorByEmail,
  getApprovedContractors,
  getContractorDashboard,     // ← नवीन controller
  acceptBooking,              // ← नवीन
  rejectBooking               // ← नवीन
} from "../controllers/contractorController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// ==================== MULTER CONFIG (तुझी आधीची तशीच) ====================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../uploads"));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|pdf/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (extname && mimetype) return cb(null, true);
    cb(new Error("Only images & PDF allowed!"));
  },
});

// ==================== PUBLIC ROUTES ====================
router.post(
  "/add",
  upload.fields([
    { name: "licenseFile", maxCount: 1 },
    { name: "photo", maxCount: 1 },
  ]),
  addContractor
);

router.get("/get-by-email/:email", getContractorByEmail);
router.get("/approved", getApprovedContractors);

// ==================== PROTECTED ROUTES (JWT लागेल) ====================

// 1. Contractor Dashboard (पूर्ण माहिती + Booking Requests)
router.get("/dashboard", protect, getContractorDashboard);

// 2. Accept Booking
router.post("/booking/:bookingId/accept", protect, acceptBooking);

// 3. Reject Booking
router.post("/booking/:bookingId/reject", protect, rejectBooking);




// contractorRoutes.js
router.get("/get-by-id/:id", async (req, res) => {
  try {
    const contractor = await Contractor.findById(req.params.id);
    if (!contractor) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, contractor });
  } catch (err) {
    res.status(500).json({ success: false });
  }
});
export default router;



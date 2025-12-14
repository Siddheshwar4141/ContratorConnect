// routes/bookingRoutes.js
import express from "express";
import { createBooking, upload } from "../controllers/bookingController.js";

const router = express.Router();

// हा लाइन बरोबर आहे → राहू दे!
// फक्त आतमध्ये (bookingController मध्ये) आता Cloudinary upload होतंय
router.post("/book", upload.array("photos", 5), createBooking);

export default router;
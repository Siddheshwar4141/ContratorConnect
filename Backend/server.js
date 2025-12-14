// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import contractorRoutes from "./routes/contractorRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";

dotenv.config();
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// uploads फोल्डर बंद → काढून टाकलं!
// app.use("/uploads", express.static(...)) ← हा लाइन पूर्ण गेला!

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/contractors", contractorRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);

// Error Handlers (Multer errors साठी)
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE")
      return res.status(400).json({ success: false, message: "फोटो 10MB पेक्षा मोठा नाही!" });
    if (error.code === "LIMIT_UNEXPECTED_FILE")
      return res.status(400).json({ success: false, message: "जास्त फोटो टाकले! (Max 5)" });
  }
  if (error) {
    console.log("Error:", error.message);
    return res.status(400).json({ success: false, message: error.message });
  }
  next();
});

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found भावा!" }));

app.use((err, req, res, next) => {
  console.error("Server Crash:", err);
  res.status(500).json({ success: false, message: "Server error भावा!", error: err.message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server चालू आहे port ${PORT} वर`);
  console.log(`Contractor Add → http://localhost:${PORT}/api/contractors/add`);
  console.log(`Booking → http://localhost:${PORT}/api/bookings/book`);
});
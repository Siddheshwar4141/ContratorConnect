// controllers/paypalController.js
import Booking from "../models/Booking.js";
import Contractor from "../models/Contractor.js";
import multer from "multer";
import path from "path";

// PayPal Base URL
const PAYPAL_API = process.env.PAYPAL_MODE === "live"
  ? "https://api-m.paypal.com"
  : "https://api-m.sandbox.paypal.com";

// Get Access Token
const getPayPalAccessToken = async () => {
  const auth = Buffer.from(
    `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
  ).toString("base64");

  const response = await fetch(`${PAYPAL_API}/v1/oauth2/token`, {
    method: "POST",
    body: "grant_type=client_credentials",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  const data = await response.json();
  return data.access_token;
};

// CREATE PAYPAL ORDER (Frontend ला दाखवायला)
export const createPaypalOrder = async (req, res) => {
  try {
    const { amount } = req.body; // amount in rupees

    const accessToken = await getPayPalAccessToken();

    const order = {
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: (amount / 83).toFixed(2), // ₹ → $ (approx 1 USD = 83 INR)
          },
          description: "Home Service Booking",
        },
      ],
      application_context: {
        brand_name: "HomeService",
        landing_page: "BILLING",
        user_action: "PAY_NOW",
        return_url: "http://localhost:3000/success",   // तुझ्या frontend चा URL
        cancel_url: "http://localhost:3000/cancel",
      },
    };

    const response = await fetch(`${PAYPAL_API}/v2/checkout/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(order),
    });

    const orderData = await response.json();
    res.json({ id: orderData.id }); // हा order ID frontend ला दे
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "PayPal order create नाही झाला!" });
  }
};

// CAPTURE PAYMENT + CREATE BOOKING
export const capturePaypalPayment = async (req, res) => {
  try {
    const {
      paypalOrderId,
      contractorId,
      userName,
      userPhone,
      alternatePhone = "",
      completeAddress,
      pincode,
      userMessage,
    } = req.body;

    // Validation
    if (!paypalOrderId || !contractorId || !userName || !userPhone || !completeAddress || !pincode || !userMessage) {
      return res.status(400).json({ success: false, message: "सगळी fields आवश्यक!" });
    }

    const accessToken = await getPayPalAccessToken();

    // Capture payment
    const captureResponse = await fetch(`${PAYPAL_API}/v2/checkout/orders/${paypalOrderId}/capture`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
    });

    const captureData = await captureResponse.json();

    if (captureData.status !== "COMPLETED") {
      return res.status(400).json({ success: false, message: "PayPal payment capture झालं नाही!" });
    }

    const capturedAmount = captureData.purchase_units[0].payments.captures[0].amount.value;
    const paymentId = captureData.purchase_units[0].payments.captures[0].id;

    // Contractor check
    const contractor = await Contractor.findById(contractorId);
    if (!contractor || contractor.status !== "approved") {
      return res.status(400).json({ success: false, message: "Contractor available नाही!" });
    }

    // Save photos
    const photos = req.files ? req.files.map(file => file.filename) : [];

    // Create booking
    const newBooking = new Booking({
      contractorId,
      userName,
      userPhone,
      alternatePhone,
      completeAddress,
      pincode,
      userMessage,
      photos,
      paymentId,
      paymentProvider: "paypal",
      amount: (capturedAmount * 83).toFixed(2), // USD → INR
      paymentStatus: "paid",
      status: "confirmed",
    });

    await newBooking.save();

    res.json({
      success: true,
      message: "PayPal payment + Booking सक्सेसफुल भावा!",
      booking: newBooking,
    });
  } catch (err) {
    console.error("PayPal capture error:", err);
    res.status(500).json({ success: false, message: "Server error!" });
  }
};

// Multer same as before
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) return cb(null, true);
    cb(new Error("फक्त images allowed!"));
  },
});
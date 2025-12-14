import crypto from "crypto";
import nodemailer from "nodemailer";
import jwt from "jsonwebtoken";
import Contractor from "../models/Contractor.js";

// In-memory OTP store
const otps = new Map();
const OTP_EXPIRE_MS = 5 * 60 * 1000; // 5 minutes

// Generate 4-digit OTP
const generateOtp = () => String(Math.floor(1000 + Math.random() * 9000));

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: { rejectUnauthorized: false },
  family: 4
});

transporter.verify((error, success) => {
  if (error) console.error("SMTP Connection Error:", error);
  else console.log("SMTP Ready! Emails will be sent.");
});

// SEND OTP – Email आणि Phone दोन्ही डेटाबेसमध्ये असले पाहिजेत
export const requestOtp = async (req, res) => {
  try {
    const { email, phone } = req.body;

    // दोन्ही Required
    if (!email || !email.includes("@")) {
      return res.status(400).json({
        success: false,
        message: "Valid email required",
      });
    }
    if (!phone || phone.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Valid 10-digit mobile number required",
      });
    }

    // Contractor शोधतो – Email आणि Phone दोन्ही मॅच पाहिजेत
    const contractor = await Contractor.findOne({
      email: email.toLowerCase(),
      phone: phone.trim()
    });

    if (!contractor) {
      return res.status(404).json({
        success: false,
        message: "Contractor not found! Email or Phone incorrect.",
      });
    }

    const otp = generateOtp();
    const id = crypto.randomUUID();
    const expiresAt = Date.now() + OTP_EXPIRE_MS;

    otps.set(id, { 
      otp, 
      email: email.toLowerCase(), 
      phone: phone.trim(), 
      expiresAt 
    });

    await transporter.sendMail({
      from: `"Contractors App" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your Secure Login OTP",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 30px; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border-radius: 16px; text-align: center;">
          <h2>Contractors App</h2>
          <p>Hello <strong>${contractor.fullName}</strong>,</p>
          <p>Your secure login OTP is:</p>
          <h1 style="font-size: 56px; letter-spacing: 12px; background: white; color: #16a34a; display: inline-block; padding: 20px 40px; border-radius: 16px; margin: 20px;">
            ${otp}
          </h1>
          <p><strong>Valid for 5 minutes only</strong></p>
          <small style="color: #ddd;">If you didn't request this, ignore this email.</small>
        </div>
      `,
    });

    console.log(`OTP sent to: ${email} | Mobile: ${phone} (${contractor.fullName})`);

    res.json({
      success: true,
      message: "OTP sent to your registered email",
    });
  } catch (err) {
    console.error("OTP Send Error:", err);
    res.status(500).json({
      success: false,
      message: "Failed to send OTP. Try again later.",
    });
  }
};

// VERIFY OTP + JWT TOKEN GENERATE
export const verifyOtp = async (req, res) => {
  try {
    const { email, phone, otp } = req.body;

    if (!email || !otp || otp.length !== 4) {
      return res.status(400).json({
        success: false,
        message: "Valid email and 4-digit OTP required",
      });
    }

    let foundKey = null;
    for (const [key, val] of otps.entries()) {
      if (val.expiresAt < Date.now()) {
        otps.delete(key);
        continue;
      }
      // Email आणि Phone दोन्ही मॅच करायचे (जर phone पाठवला असेल तर)
      const emailMatch = val.email === email.toLowerCase();
      const phoneMatch = phone ? val.phone === phone.trim() : true;

      if (emailMatch && phoneMatch && val.otp === otp) {
        foundKey = key;
        break;
      }
    }

    if (!foundKey) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP",
      });
    }

    otps.delete(foundKey);

    const contractor = await Contractor.findOne({ 
      email: email.toLowerCase(),
      ...(phone && { phone: phone.trim() })
    });

    if (!contractor) {
      return res.status(404).json({ success: false, message: "Contractor not found" });
    }

    const token = jwt.sign(
      { id: contractor._id, email: contractor.email },
      process.env.JWT_SECRET || "contractor-app-secret-2025",
      { expiresIn: "7d" }
    );

    console.log(`Login successful: ${email} | ${phone || "No phone"}`);

    res.json({
      success: true,
      message: "Login successful! Welcome back",
      token,
      contractor: {
        id: contractor._id,
        fullName: contractor.fullName,
        email: contractor.email,
        phone: contractor.phone,
        category: contractor.category,
        photo: contractor.photo,
        isVerified: contractor.isVerified || false,
      },
    });
  } catch (err) {
    console.error("Verify OTP Error:", err);
    res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};
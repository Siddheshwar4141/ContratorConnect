// backend/middleware/auth.js
import jwt from "jsonwebtoken";
import Contractor from "../models/Contractor.js";

// JWT Verify करणारा Middleware
const protect = async (req, res, next) => {
  let token;

  // Header मधून Bearer Token घेतो
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];

      // Token verify करतो
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "contractor-app-secret-2025"
      );

      // DB मधून contractor काढतो (password शिवाय)
      const contractor = await Contractor.findById(decoded.id).select("-password");
      
      if (!contractor) {
        return res.status(401).json({
          success: false,
          message: "Contractor not found",
        });
      }

      // req मध्ये contractor जोडतो – पुढच्या route मध्ये वापरता येईल
      req.contractor = contractor;
      next(); // पुढे जा

    } catch (error) {
      console.error("Token error:", error.message);
      return res.status(401).json({
        success: false,
        message: "Invalid or expired token. Please login again.",
      });
    }
  }

  // Token नसेल तर
  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Access denied. No token provided.",
    });
  }
};

export default protect;
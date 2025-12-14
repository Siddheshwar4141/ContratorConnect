// routes/paymentRoutes.js
import express from "express";
import { createOrder, verifyOrder } from "../controllers/paymentController.js";

const router = express.Router();

router.post("/create-order", createOrder);
router.post("/verify-order", verifyOrder);

export default router;
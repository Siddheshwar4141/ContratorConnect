// controllers/cashfreeController.js
import crypto from "crypto";

const CASHFREE_APP_ID = process.env.CASHFREE_APP_ID;
const CASHFREE_SECRET_KEY = process.env.CASHFREE_SECRET_KEY;

export const createCashfreeOrder = async (req, res) => {
  try {
    const { amount, customerName, customerPhone, customerEmail = `${customerPhone}@example.com` } = req.body;

    const order_id = `order_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    const payload = {
      order_id,
      order_amount: Number(amount),
      order_currency: "INR",
      customer_details: {
        customer_id: `cust_${Date.now()}`,
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: `+91${customerPhone}`,
      },
      order_meta: {
        return_url: `http://localhost:3000/booking-success?order_id={order_id}`,
        notify_url: "https://yourdomain.com/webhook", // optional
      },
    };

    // Signature generate
    const dataString = JSON.stringify(payload);
    const signature = crypto
      .createHmac("sha256", CASHFREE_SECRET_KEY)
      .update(dataString)
      .digest("base64");

    const response = await fetch("https://sandbox.cashfree.com/pg/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-version": "2023-08-01",
        "x-client-id": CASHFREE_APP_ID,
        "x-client-secret": CASHFREE_SECRET_KEY,
      },
      body: dataString,
    });

    const result = await response.json();

    if (result.order_status === "ACTIVE") {
      res.json({
        success: true,
        payment_session_id: result.payment_session_id,
        order_id: result.order_id,
      });
    } else {
      res.status(400).json({ success: false, message: result.message || "Order creation failed" });
    }
  } catch (err) {
    console.error("Cashfree Order Error:", err);
    res.status(500).json({ success: false, message: "Cashfree server error" });
  }
};
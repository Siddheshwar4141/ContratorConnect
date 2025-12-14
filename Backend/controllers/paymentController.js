// controllers/paymentController.js
import axios from "axios";

const BASE_URL = "https://sandbox.cashfree.com/pg";

export const createOrder = async (req, res) => {
  try {
    const { amount, customerName, customerPhone } = req.body;

    const order_id = "order_" + Date.now();

    const payload = {
      order_id,
      order_amount: Number(amount),
      order_currency: "INR",
      customer_details: {
        customer_id: "user_" + Date.now(),
        customer_name: customerName,
        customer_email: `${customerPhone}@example.com`,
        customer_phone: "+91" + customerPhone,
      },
      order_meta: {
        return_url: "http://localhost:3000/booking-success",
      },
    };

    const response = await axios.post(
      "https://sandbox.cashfree.com/pg/orders",
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "x-api-version": "2023-08-01",
          "x-client-id": process.env.CASHFREE_APP_ID,
          "x-client-secret": process.env.CASHFREE_SECRET_KEY,
        },
      }
    );

    const result = response.data;

    if (result.order_status === "ACTIVE") {
      return res.json({
        success: true,
        order_id: result.order_id,
        payment_session_id: result.payment_session_id,
      });
    } else {
      return res.status(400).json({ success: false, message: "Order not active" });
    }
  } catch (err) {
    console.error("Cashfree Error:", err.response?.data || err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const verifyOrder = async (req, res) => {
  try {
    const { order_id } = req.body;

    const response = await axios.get(`${BASE_URL}/orders/${order_id}`, {
      headers: {
        "x-api-version": "2023-08-01",
        "x-client-id": process.env.CASHFREE_APP_ID,
        "x-client-secret": process.env.CASHFREE_SECRET_KEY,
      },
    });

    if (response.data.order_status === "PAID") {
      res.json({ success: true });
    } else {
      res.json({ success: false, message: "Payment not completed" });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: "Verification failed" });
  }
};


import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// ADMIN: View all orders
// CUSTOMER: View only their own orders
router.get("/", protect, async (req, res) => {
  try {
    const filter =
      req.user.role === "admin"
        ? {}
        : { customer: req.user._id };

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// Logged-in customers can create orders for themselves
router.post("/", protect, async (req, res) => {
  try {
    const { productName, quantity, deliveryDate, amount } = req.body;

    if (
      !productName?.trim() ||
      quantity === undefined ||
      !deliveryDate ||
      amount === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required order details.",
      });
    }

    if (
      !Number.isInteger(Number(quantity)) ||
      Number(quantity) < 1 ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) < 0 ||
      !Number.isFinite(Date.parse(deliveryDate))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid quantity, amount and delivery date.",
      });
    }

    const order = await Order.create({
      orderNumber: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      customer: req.user._id,
      customerName: req.user.name,
      productName: productName.trim(),
      quantity: Number(quantity),
      deliveryDate,
      amount: Number(amount),
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Order registered successfully!",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
});

// Only ADMIN can update order status
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const allowedStatuses = [
      "Pending",
      "In Production",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully!",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;

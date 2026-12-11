
import express from "express";
import mongoose from "mongoose";
import Payment from "../models/Payment.js";
import Artisan from "../models/Artisan.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import Payment from "../models/Payment.js";
const router = express.Router();

router.use(protect, adminOnly);

// GET all payments
router.get("/", async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("artisan", "name artisanId village specialization")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch payments.",
      error: error.message,
    });
  }
});

// GET single payment
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(req.params.id).populate("artisan");

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    res.json({ success: true, data: payment });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch payment.",
      error: error.message,
    });
  }
});

// CREATE payment record
router.post("/", async (req, res) => {
  try {
    const {
      artisanId,
      payrollPeriod,
      amount,
      amountPaid = 0,
      paymentMethod = "Cash",
      paymentDate,
      referenceNumber,
      notes,
    } = req.body;

    if (!artisanId || !payrollPeriod || amount === undefined) {
      return res.status(400).json({
        success: false,
        message: "Artisan, payroll period and total wage are required.",
      });
    }

    if (!mongoose.isValidObjectId(artisanId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artisan ID.",
      });
    }

    const total = Number(amount);
    const paid = Number(amountPaid);

    if (
      !Number.isFinite(total) ||
      !Number.isFinite(paid) ||
      total <= 0 ||
      paid < 0 ||
      paid > total
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid wage and payment amount.",
      });
    }

    const artisan = await Artisan.findById(artisanId);

    if (!artisan) {
      return res.status(404).json({
        success: false,
        message: "Artisan not found.",
      });
    }

    const payment = await Payment.create({
      paymentId: `PAY-${Date.now().toString().slice(-8)}`,
      artisan: artisan._id,
      artisanName: artisan.name,
      payrollPeriod,
      amount: total,
      amountPaid: paid,
      paymentMethod,
      paymentDate: paymentDate || Date.now(),
      referenceNumber,
      notes,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Payment record created successfully.",
      data: payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Could not create payment record.",
      error: error.message,
    });
  }
});

// UPDATE payment record
router.patch("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    const allowedFields = [
      "payrollPeriod",
      "amount",
      "amountPaid",
      "paymentMethod",
      "paymentDate",
      "referenceNumber",
      "notes",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        payment[field] = req.body[field];
      }
    });

    if (req.body.artisanId !== undefined) {
      if (!mongoose.isValidObjectId(req.body.artisanId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid artisan ID.",
        });
      }

      const artisan = await Artisan.findById(req.body.artisanId);

      if (!artisan) {
        return res.status(404).json({
          success: false,
          message: "Artisan not found.",
        });
      }

      payment.artisan = artisan._id;
      payment.artisanName = artisan.name;
    }

    await payment.save();

    res.json({
      success: true,
      message: "Payment updated successfully.",
      data: payment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Could not update payment.",
      error: error.message,
    });
  }
});

// DELETE payment record
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment ID.",
      });
    }

    const payment = await Payment.findByIdAndDelete(req.params.id);

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment not found.",
      });
    }

    res.json({
      success: true,
      message: "Payment record deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Could not delete payment.",
      error: error.message,
    });
  }
});

export default router;

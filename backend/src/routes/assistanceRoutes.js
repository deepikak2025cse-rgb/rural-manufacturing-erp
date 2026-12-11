
import express from "express";
import mongoose from "mongoose";
import Assistance from "../models/Assistance.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a new assistance request.
// Any authenticated user can submit a request.
router.post("/", protect, async (req, res) => {
  try {
    const { category, subject, description, priority } = req.body;

    if (!subject?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Subject and description are required.",
      });
    }

    const request = await Assistance.create({
      requestId: `AS-${Date.now()}`,
      requester: req.user._id,
      requesterName: req.user.name || "User",
      requesterEmail: req.user.email || "",
      category: category || "General",
      subject: subject.trim(),
      description: description.trim(),
      priority: priority || "Medium",
      status: "Pending",
    });

    res.status(201).json({
      success: true,
      message: "Assistance request submitted successfully.",
      data: request,
    });
  } catch (error) {
    console.error("Create assistance request:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Unable to create assistance request.",
    });
  }
});

// Get all requests for admins; users can see only their own.
router.get("/", protect, async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";

    const filter = isAdmin
      ? {}
      : { requester: req.user._id };

    const requests = await Assistance.find(filter)
      .populate("requester", "name email")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: requests.length,
      data: requests,
    });
  } catch (error) {
    console.error("Fetch assistance requests:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch assistance requests.",
    });
  }
});

// Get one request.
router.get("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assistance request ID.",
      });
    }

    const request = await Assistance.findById(id)
      .populate("requester", "name email");

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Assistance request not found.",
      });
    }

    const isAdmin = req.user.role === "admin";
    const isOwner = request.requester?._id?.toString() === req.user._id.toString();

    if (!isAdmin && !isOwner) {
      return res.status(403).json({
        success: false,
        message: "You are not allowed to view this request.",
      });
    }

    res.json({
      success: true,
      data: request,
    });
  } catch (error) {
    console.error("Fetch assistance request:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch assistance request.",
    });
  }
});

// Admin-only status and response updates.
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assistance request ID.",
      });
    }

    const request = await Assistance.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Assistance request not found.",
      });
    }

    const allowedFields = ["status", "priority", "adminResponse"];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        request[field] = req.body[field];
      }
    });

    if (request.status === "Resolved") {
      request.resolvedAt = request.resolvedAt || new Date();
    } else {
      request.resolvedAt = null;
    }

    await request.save();

    res.json({
      success: true,
      message: "Assistance request updated successfully.",
      data: request,
    });
  } catch (error) {
    console.error("Update assistance request:", error);

    res.status(400).json({
      success: false,
      message: error.message || "Unable to update assistance request.",
    });
  }
});

// Admin-only deletion.
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assistance request ID.",
      });
    }

    const request = await Assistance.findByIdAndDelete(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Assistance request not found.",
      });
    }

    res.json({
      success: true,
      message: "Assistance request deleted successfully.",
    });
  } catch (error) {
    console.error("Delete assistance request:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete assistance request.",
    });
  }
});

export default router;

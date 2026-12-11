
import express from "express";
import mongoose from "mongoose";
import Artisan from "../models/Artisan.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

// GET all artisans
router.get("/", async (req, res) => {
  try {
    const artisans = await Artisan.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: artisans.length,
      data: artisans,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch artisans.",
      error: error.message,
    });
  }
});

// GET one artisan
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artisan ID.",
      });
    }

    const artisan = await Artisan.findById(req.params.id);

    if (!artisan) {
      return res.status(404).json({
        success: false,
        message: "Artisan not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: artisan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch artisan.",
      error: error.message,
    });
  }
});

// CREATE artisan
router.post("/", async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      village,
      gender,
      specialization,
      skills,
      experienceYears,
      status,
      assignedWork,
      completedWork,
      dailyWage,
      joinedDate,
      notes,
    } = req.body;

    if (!name || !phone || !village || !specialization) {
      return res.status(400).json({
        success: false,
        message: "Name, phone, village and specialization are required.",
      });
    }

    const existingPhone = await Artisan.findOne({ phone: phone.trim() });

    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "An artisan with this phone number already exists.",
      });
    }

    const artisan = await Artisan.create({
      artisanId: `ART-${Date.now().toString().slice(-7)}`,
      name,
      phone,
      email,
      village,
      gender,
      specialization,
      skills: Array.isArray(skills) ? skills : [],
      experienceYears,
      status,
      assignedWork,
      completedWork,
      dailyWage,
      joinedDate,
      notes,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Artisan registered successfully.",
      data: artisan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to register artisan.",
      error: error.message,
    });
  }
});

// UPDATE artisan
router.patch("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artisan ID.",
      });
    }

    const allowedFields = [
      "name",
      "phone",
      "email",
      "village",
      "gender",
      "specialization",
      "skills",
      "experienceYears",
      "status",
      "assignedWork",
      "completedWork",
      "dailyWage",
      "joinedDate",
      "notes",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.phone) {
      const duplicate = await Artisan.findOne({
        phone: updates.phone.trim(),
        _id: { $ne: req.params.id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "This phone number belongs to another artisan.",
        });
      }
    }

    const artisan = await Artisan.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!artisan) {
      return res.status(404).json({
        success: false,
        message: "Artisan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Artisan updated successfully.",
      data: artisan,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update artisan.",
      error: error.message,
    });
  }
});

// DELETE artisan
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid artisan ID.",
      });
    }

    const artisan = await Artisan.findByIdAndDelete(req.params.id);

    if (!artisan) {
      return res.status(404).json({
        success: false,
        message: "Artisan not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Artisan deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to delete artisan.",
      error: error.message,
    });
  }
});

export default router;


import express from "express";
import mongoose from "mongoose";

import Production from "../models/Production.js";
import Product from "../models/Product.js";
import Inventory from "../models/Inventory.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL PRODUCTION JOBS
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const jobs = await Production.find()
      .populate("product", "productName sku price image")
      .populate("materials.inventoryItem", "productName category sku quantity unit")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    console.error("Fetch production jobs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch production jobs.",
    });
  }
});

// GET SINGLE PRODUCTION JOB
router.get("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid production job ID.",
      });
    }

    const job = await Production.findById(req.params.id)
      .populate("product", "productName sku price image")
      .populate("materials.inventoryItem", "productName category sku quantity unit");

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Production job not found.",
      });
    }

    res.status(200).json({
      success: true,
      data: job,
    });
  } catch (error) {
    console.error("Fetch production job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to fetch production job.",
    });
  }
});

// CREATE PRODUCTION JOB
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const {
      product,
      plannedQuantity,
      artisanName,
      materials,
      expectedCompletionDate,
      notes,
    } = req.body;

    if (!product || !mongoose.isValidObjectId(product)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid product.",
      });
    }

    if (
      !plannedQuantity ||
      !Number.isFinite(Number(plannedQuantity)) ||
      Number(plannedQuantity) < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Planned quantity must be at least 1.",
      });
    }

    if (
      !expectedCompletionDate ||
      Number.isNaN(new Date(expectedCompletionDate).getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid expected completion date.",
      });
    }

    if (new Date(expectedCompletionDate) < new Date(new Date().setHours(0, 0, 0, 0))) {
      return res.status(400).json({
        success: false,
        message: "Expected completion date cannot be in the past.",
      });
    }

    const selectedProduct = await Product.findById(product);

    if (!selectedProduct || selectedProduct.isActive === false) {
      return res.status(404).json({
        success: false,
        message: "Selected product was not found or is inactive.",
      });
    }

    const productionMaterials = Array.isArray(materials) ? materials : [];

    for (const material of productionMaterials) {
      if (
        !material.inventoryItem ||
        !mongoose.isValidObjectId(material.inventoryItem)
      ) {
        return res.status(400).json({
          success: false,
          message: "Each material must reference a valid inventory item.",
        });
      }

      if (
        !Number.isFinite(Number(material.requiredQuantity)) ||
        Number(material.requiredQuantity) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Material quantity must be greater than zero.",
        });
      }

      const inventoryItem = await Inventory.findById(material.inventoryItem);

      if (!inventoryItem) {
        return res.status(404).json({
          success: false,
          message: "One of the selected inventory materials was not found.",
        });
      }

      material.materialName = inventoryItem.productName;
      material.sku = inventoryItem.sku;
      material.unit = inventoryItem.unit || "Pieces";
    }

    const job = await Production.create({
      jobNumber: `JOB-${Date.now()}`,
      product: selectedProduct._id,
      productName: selectedProduct.productName,
      productSku: selectedProduct.sku,
      plannedQuantity: Number(plannedQuantity),
      completedQuantity: 0,
      artisanName: artisanName?.trim() || "Unassigned",
      materials: productionMaterials,
      status: "Pending",
      startDate: null,
      expectedCompletionDate: new Date(expectedCompletionDate),
      notes: notes?.trim() || "",
      createdBy: req.user._id,
    });

    const populatedJob = await Production.findById(job._id)
      .populate("product", "productName sku price image")
      .populate("materials.inventoryItem", "productName category sku quantity unit");

    res.status(201).json({
      success: true,
      message: "Production job created successfully.",
      data: populatedJob,
    });
  } catch (error) {
    console.error("Create production job error:", error);

    res.status(500).json({
      success: false,
      message: error.message || "Unable to create production job.",
    });
  }
});

// UPDATE PRODUCTION PROGRESS
router.patch("/:id/progress", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid production job ID.",
      });
    }

    const { completedQuantity } = req.body;

    if (
      completedQuantity === undefined ||
      !Number.isFinite(Number(completedQuantity)) ||
      Number(completedQuantity) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid completed quantity.",
      });
    }

    const job = await Production.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Production job not found.",
      });
    }

    if (job.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled jobs cannot be updated.",
      });
    }

    const quantity = Number(completedQuantity);

    if (quantity > job.plannedQuantity) {
      return res.status(400).json({
        success: false,
        message: "Completed quantity cannot exceed planned quantity.",
      });
    }

    job.completedQuantity = quantity;

    if (quantity === job.plannedQuantity) {
      job.status = "Completed";
      job.completedAt = new Date();

      if (!job.startDate) {
        job.startDate = new Date();
      }
    } else if (quantity > 0) {
      job.status = "In Progress";
      job.completedAt = null;

      if (!job.startDate) {
        job.startDate = new Date();
      }
    } else {
      job.status = "Pending";
      job.completedAt = null;
    }

    await job.save();

    const updatedJob = await Production.findById(job._id)
      .populate("product", "productName sku price image")
      .populate("materials.inventoryItem", "productName category sku quantity unit");

    res.status(200).json({
      success: true,
      message: "Production progress updated successfully.",
      data: updatedJob,
    });
  } catch (error) {
    console.error("Update production progress error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update production progress.",
    });
  }
});

// UPDATE PRODUCTION STATUS
router.patch("/:id/status", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid production job ID.",
      });
    }

    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "In Progress",
      "Completed",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid production status.",
      });
    }

    const job = await Production.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Production job not found.",
      });
    }

    if (job.status === "Cancelled" || job.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "Completed or cancelled jobs cannot change status.",
      });
    }

    if (
      status === "Completed" &&
      job.completedQuantity < job.plannedQuantity
    ) {
      return res.status(400).json({
        success: false,
        message: "Update completed quantity to the planned quantity before completing this job.",
      });
    }

    job.status = status;

    if (status === "In Progress" && !job.startDate) {
      job.startDate = new Date();
    }

    if (status === "Completed") {
      job.completedAt = new Date();
    }

    if (status === "Cancelled") {
      job.completedAt = null;
    }

    await job.save();

    res.status(200).json({
      success: true,
      message: `Production job marked as ${status}.`,
      data: job,
    });
  } catch (error) {
    console.error("Update production status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update production status.",
    });
  }
});

// DELETE PRODUCTION JOB
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid production job ID.",
      });
    }

    const job = await Production.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Production job not found.",
      });
    }

    if (job.status === "In Progress" || job.status === "Completed") {
      return res.status(400).json({
        success: false,
        message: "In-progress or completed jobs cannot be deleted.",
      });
    }

    await Production.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Production job deleted successfully.",
    });
  } catch (error) {
    console.error("Delete production job error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete production job.",
    });
  }
});

export default router;


import express from "express";
import mongoose from "mongoose";

import QualityInspection from "../models/QualityInspection.js";
import Product from "../models/Product.js";
import Production from "../models/Production.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

// GET ALL QUALITY INSPECTIONS
router.get("/", async (req, res) => {
  try {
    const inspections = await QualityInspection.find()
      .populate("product", "productName sku")
      .populate("productionJob", "jobNumber")
      .populate("inspectedBy", "name email")
      .sort({ inspectionDate: -1 });

    res.status(200).json({
      success: true,
      count: inspections.length,
      data: inspections,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// CREATE QUALITY INSPECTION
router.post("/", async (req, res) => {
  try {
    const {
      productId,
      productionJobId,
      artisanName,
      inspectorName,
      quantityInspected,
      passedQuantity,
      failedQuantity,
      defectType,
      defectDescription,
      inspectionDate,
      remarks,
    } = req.body;

    const inspected = Number(quantityInspected);
    const passed = Number(passedQuantity);
    const failed = Number(failedQuantity);

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid product.",
      });
    }

    if (!inspectorName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Inspector name is required.",
      });
    }

    if (
      !Number.isInteger(inspected) ||
      !Number.isInteger(passed) ||
      !Number.isInteger(failed) ||
      inspected < 1 ||
      passed < 0 ||
      failed < 0 ||
      passed + failed !== inspected
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Passed quantity and failed quantity must add up to the inspected quantity.",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    let productionJob = null;

    if (productionJobId) {
      if (!mongoose.Types.ObjectId.isValid(productionJobId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid production job.",
        });
      }

      productionJob = await Production.findById(productionJobId);

      if (!productionJob) {
        return res.status(404).json({
          success: false,
          message: "Production job not found.",
        });
      }
    }

    const qualityScore = Math.round((passed / inspected) * 100);

    let status = "Rework";

    if (failed === 0) status = "Passed";
    else if (passed === 0) status = "Failed";

    const inspection = await QualityInspection.create({
      inspectionNumber: `QC-${Date.now()}`,
      product: product._id,
      productName: product.productName,
      productSku: product.sku || "",
      productionJob: productionJob?._id || null,
      artisanName: artisanName?.trim() || "Unassigned",
      inspectorName: inspectorName.trim(),
      quantityInspected: inspected,
      passedQuantity: passed,
      failedQuantity: failed,
      defectType: defectType || "None",
      defectDescription: defectDescription || "",
      qualityScore,
      status,
      inspectionDate: inspectionDate || new Date(),
      remarks: remarks || "",
      inspectedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Quality inspection created successfully.",
      data: inspection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// UPDATE QUALITY INSPECTION
router.patch("/:id", async (req, res) => {
  try {
    const inspection = await QualityInspection.findById(req.params.id);

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found.",
      });
    }

    const allowedFields = [
      "artisanName",
      "inspectorName",
      "quantityInspected",
      "passedQuantity",
      "failedQuantity",
      "defectType",
      "defectDescription",
      "inspectionDate",
      "remarks",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        inspection[field] = req.body[field];
      }
    });

    const inspected = Number(inspection.quantityInspected);
    const passed = Number(inspection.passedQuantity);
    const failed = Number(inspection.failedQuantity);

    if (
      !Number.isInteger(inspected) ||
      !Number.isInteger(passed) ||
      !Number.isInteger(failed) ||
      inspected < 1 ||
      passed < 0 ||
      failed < 0 ||
      passed + failed !== inspected
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Passed quantity and failed quantity must add up to the inspected quantity.",
      });
    }

    if (!inspection.inspectorName?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Inspector name is required.",
      });
    }

    inspection.qualityScore = Math.round((passed / inspected) * 100);

    if (failed === 0) inspection.status = "Passed";
    else if (passed === 0) inspection.status = "Failed";
    else inspection.status = "Rework";

    await inspection.save();

    res.status(200).json({
      success: true,
      message: "Inspection updated successfully.",
      data: inspection,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// DELETE QUALITY INSPECTION
router.delete("/:id", async (req, res) => {
  try {
    const inspection = await QualityInspection.findByIdAndDelete(
      req.params.id
    );

    if (!inspection) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Inspection deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;

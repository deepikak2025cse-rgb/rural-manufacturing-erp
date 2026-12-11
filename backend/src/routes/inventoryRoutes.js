
import express from "express";
import mongoose from "mongoose";
import Inventory from "../models/Inventory.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET: View all inventory items (Admin only)
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const items = await Inventory.find().sort({ updatedAt: -1 });

    const totalItems = items.length;
    const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalStockValue = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0
    );
    const lowStockItems = items.filter(
      (item) => item.quantity <= item.reorderLevel
    );

    res.json({
      success: true,
      items,
      summary: {
        totalItems,
        totalUnits,
        totalStockValue,
        lowStockCount: lowStockItems.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory.",
    });
  }
});

// POST: Add a new inventory item
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const {
      productName,
      category,
      sku,
      quantity,
      unit,
      reorderLevel,
      unitPrice,
      supplier,
      location,
    } = req.body;

    if (
      !productName ||
      !category ||
      !sku ||
      quantity === undefined ||
      unitPrice === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide product name, category, SKU, quantity and unit price.",
      });
    }

    const existingItem = await Inventory.findOne({
      sku: sku.trim().toUpperCase(),
    });

    if (existingItem) {
      return res.status(409).json({
        success: false,
        message: "An item with this SKU already exists.",
      });
    }

    const item = await Inventory.create({
      productName,
      category,
      sku,
      quantity,
      unit,
      reorderLevel,
      unitPrice,
      supplier,
      location,
    });

    res.status(201).json({
      success: true,
      message: "Inventory item added successfully.",
      item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to add inventory item.",
    });
  }
});

// PUT: Update inventory item
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory item ID.",
      });
    }

    const allowedFields = [
      "productName",
      "category",
      "sku",
      "quantity",
      "unit",
      "reorderLevel",
      "unitPrice",
      "supplier",
      "location",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.sku) {
      updates.sku = updates.sku.trim().toUpperCase();

      const duplicate = await Inventory.findOne({
        sku: updates.sku,
        _id: { $ne: req.params.id },
      });

      if (duplicate) {
        return res.status(409).json({
          success: false,
          message: "Another item already uses this SKU.",
        });
      }
    }

    const item = await Inventory.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found.",
      });
    }

    res.json({
      success: true,
      message: "Inventory updated successfully.",
      item,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update inventory.",
    });
  }
});

// DELETE: Remove an inventory item
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid inventory item ID.",
      });
    }

    const item = await Inventory.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found.",
      });
    }

    res.json({
      success: true,
      message: "Inventory item deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to delete inventory item.",
    });
  }
});

export default router;


import mongoose from "mongoose";

const productionMaterialSchema = new mongoose.Schema(
  {
    inventoryItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Inventory",
      required: true,
    },

    materialName: {
      type: String,
      required: true,
      trim: true,
    },

    sku: {
      type: String,
      required: true,
      trim: true,
    },

    requiredQuantity: {
      type: Number,
      required: true,
      min: 0.01,
    },

    unit: {
      type: String,
      default: "Pieces",
      trim: true,
    },
  },
  { _id: false }
);

const productionSchema = new mongoose.Schema(
  {
    jobNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    productName: {
      type: String,
      required: true,
      trim: true,
    },

    productSku: {
      type: String,
      required: true,
      trim: true,
    },

    plannedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },

    completedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },

    artisanName: {
      type: String,
      trim: true,
      default: "Unassigned",
    },

    materials: {
      type: [productionMaterialSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["Pending", "In Progress", "Completed", "Cancelled"],
      default: "Pending",
    },

    startDate: {
      type: Date,
      default: null,
    },

    expectedCompletionDate: {
      type: Date,
      required: true,
    },

    completedAt: {
      type: Date,
      default: null,
    },

    notes: {
      type: String,
      trim: true,
      default: "",
      maxlength: 1000,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

productionSchema.index({ status: 1, createdAt: -1 });
productionSchema.index({ expectedCompletionDate: 1 });

const Production = mongoose.model("Production", productionSchema);

export default Production;


import mongoose from "mongoose";

const qualityInspectionSchema = new mongoose.Schema(
  {
    inspectionNumber: {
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
      default: "",
    },
    productionJob: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Production",
      default: null,
    },
    artisanName: {
      type: String,
      default: "Unassigned",
    },
    inspectorName: {
      type: String,
      required: true,
      trim: true,
    },
    quantityInspected: {
      type: Number,
      required: true,
      min: 1,
    },
    passedQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    failedQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    defectType: {
      type: String,
      default: "None",
    },
    defectDescription: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    qualityScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    status: {
      type: String,
      enum: ["Passed", "Failed", "Rework"],
      default: "Passed",
    },
    inspectionDate: {
      type: Date,
      default: Date.now,
    },
    remarks: {
      type: String,
      default: "",
      maxlength: 1000,
    },
    inspectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

qualityInspectionSchema.index({
  status: 1,
  inspectionDate: -1,
});

const QualityInspection = mongoose.model(
  "QualityInspection",
  qualityInspectionSchema
);

export default QualityInspection;

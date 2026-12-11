
import mongoose from "mongoose";

const artisanSchema = new mongoose.Schema(
  {
    artisanId: {
      type: String,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },

    village: {
      type: String,
      required: true,
      trim: true,
    },

    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
      default: "Other",
    },

    specialization: {
      type: String,
      required: true,
      trim: true,
    },

    skills: {
      type: [String],
      default: [],
    },

    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["Active", "Inactive"],
      default: "Active",
    },

    assignedWork: {
      type: Number,
      default: 0,
      min: 0,
    },

    completedWork: {
      type: Number,
      default: 0,
      min: 0,
    },

    dailyWage: {
      type: Number,
      default: 0,
      min: 0,
    },

    joinedDate: {
      type: Date,
      default: Date.now,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

artisanSchema.index({ name: "text", village: "text", specialization: "text" });

const Artisan = mongoose.model("Artisan", artisanSchema);

export default Artisan;

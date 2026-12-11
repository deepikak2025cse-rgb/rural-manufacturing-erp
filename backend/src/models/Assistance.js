
import mongoose from "mongoose";

const assistanceSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      unique: true,
      trim: true,
    },
    requester: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    requesterName: {
      type: String,
      required: true,
      trim: true,
    },
    requesterEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
    },
    category: {
      type: String,
      enum: [
        "General",
        "Orders",
        "Inventory",
        "Production",
        "Payment Issue",
        "Account",
        "Technical",
      ],
      default: "General",
    },
    subject: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved"],
      default: "Pending",
    },
    adminResponse: {
      type: String,
      trim: true,
      default: "",
    },
    resolvedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

assistanceSchema.index({
  requesterName: "text",
  subject: "text",
  description: "text",
});

const Assistance = mongoose.model("Assistance", assistanceSchema);

export default Assistance;

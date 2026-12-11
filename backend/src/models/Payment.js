import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    paymentId: { type: String, unique: true, trim: true },
    artisan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Artisan",
      required: true,
    },
    artisanName: { type: String, required: true, trim: true },
    payrollPeriod: {
      type: String,
      required: true,
      match: /^\d{4}-(0[1-9]|1[0-2])$/,
    },
    amount: { type: Number, required: true, min: 0.01 },
    amountPaid: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["Pending", "Partially Paid", "Paid"],
      default: "Pending",
    },
    paymentMethod: {
      type: String,
      enum: ["Cash", "UPI", "Bank Transfer"],
      default: "Cash",
    },
    paymentDate: { type: Date, default: Date.now },
    referenceNumber: { type: String, trim: true, default: "" },
    notes: { type: String, trim: true, default: "" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  { timestamps: true }
);

paymentSchema.pre("validate", function () {
  if (this.amountPaid > this.amount) {
    this.invalidate("amountPaid", "Amount paid cannot exceed total wage.");
  }

  if (this.amountPaid === 0) {
    this.status = "Pending";
  } else if (this.amountPaid === this.amount) {
    this.status = "Paid";
  } else {
    this.status = "Partially Paid";
  }
});

paymentSchema.virtual("balance").get(function () {
  return Math.max(0, this.amount - this.amountPaid);
});

paymentSchema.set("toJSON", { virtuals: true });
paymentSchema.set("toObject", { virtuals: true });

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;

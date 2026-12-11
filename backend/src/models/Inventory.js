
import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    sku: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },

    unit: {
      type: String,
      default: "Pieces",
      trim: true,
    },

    reorderLevel: {
      type: Number,
      default: 10,
      min: 0,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    supplier: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Automatically calculate stock value
inventorySchema.virtual("stockValue").get(function () {
  return this.quantity * this.unitPrice;
});

// Automatically identify low stock
inventorySchema.virtual("isLowStock").get(function () {
  return this.quantity <= this.reorderLevel;
});

inventorySchema.set("toJSON", { virtuals: true });
inventorySchema.set("toObject", { virtuals: true });

const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;

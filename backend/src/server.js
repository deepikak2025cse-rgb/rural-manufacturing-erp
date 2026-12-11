
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";

// Route imports
import authRoutes from "./routes/authRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import inventoryRoutes from "./routes/inventoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import productionRoutes from "./routes/productionRoutes.js";
import qualityRoutes from "./routes/qualityRoutes.js";
import artisanRoutes from "./routes/artisanRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import assistanceRoutes from "./routes/assistanceRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/production", productionRoutes);
app.use("/api/quality", qualityRoutes);
app.use("/api/artisans", artisanRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/assistance", assistanceRoutes);

// Backend health check
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "RuralERP Backend is running successfully!",
    version: "1.0.0",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((error, req, res, next) => {
  console.error("Server Error:", error);

  res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal Server Error",
  });
});

// Start server
const startServer = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from the .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected successfully!");
    console.log(`Database: ${mongoose.connection.name}`);

    app.listen(PORT, () => {
      console.log(`RuralERP Backend running on port ${PORT}`);
      console.log("Authentication API registered successfully.");
      console.log("Orders API registered successfully.");
      console.log("Inventory API registered successfully.");
      console.log("Products API registered successfully.");
      console.log("Production API registered successfully.");
      console.log("Quality Control API registered successfully.");
      console.log("Artisan Management API registered successfully.");
      console.log("Payments Management API registered successfully.");
      console.log("Need Assistance API registered successfully.");
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

export default app;

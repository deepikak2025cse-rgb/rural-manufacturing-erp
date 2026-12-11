
import mongoose from "mongoose";
import dotenv from "dotenv";

import Product from "../models/Product.js";
import Order from "../models/Order.js";

dotenv.config();

const customers = [
  "Ananya Sharma",
  "Rahul Nair",
  "Priya Menon",
  "Arjun Kumar",
  "Meera Krishnan",
  "Vikram Patel",
  "Kavya Reddy",
  "Sanjay Iyer",
  "Divya Menon",
  "Karthik Raj",
  "Sneha Gupta",
  "Aditya Rao",
  "Lakshmi Devi",
  "Rohan Das",
  "Nisha Thomas",
  "Pranav Shah",
  "Aishwarya S",
  "Manoj Kumar",
  "Harini Raj",
  "Naveen Kumar",
  "Pooja Nair",
  "Surya Prakash",
  "Anjali Rao",
  "Gokul Raj",
  "Keerthana M",
  "Ramesh Babu",
  "Shalini Devi",
  "Madhan Kumar",
  "Akash Verma",
  "Swathi Krishnan",
  "Varun Menon",
  "Deepa Raj",
  "Suresh Babu",
  "Monisha K",
  "Abinaya R",
  "Nithin Thomas",
  "Ritika Sharma",
  "Hari Prasad",
  "Janani S",
  "Vishal Kumar",
  "Malavika Nair",
  "Ashwin Raj",
];

const months = [
  { month: 6, name: "June" },
  { month: 7, name: "July" },
  { month: 8, name: "August" },
  { month: 9, name: "September" },
  { month: 10, name: "October" },
  { month: 11, name: "November" },
  { month: 12, name: "December" },
];

const statuses = [
  "Completed",
  "Completed",
  "Completed",
  "In Production",
  "Pending",
  "Completed",
  "In Production",
  "Pending",
  "Completed",
  "Cancelled",
  "Completed",
  "Pending",
];

async function addMoreDemoOrders() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected.");

    const products = await Product.find({
      isActive: true,
    }).lean();

    if (products.length === 0) {
      throw new Error(
        "No active products found. Run the original seeder first."
      );
    }

    let createdCount = 0;

    for (let monthIndex = 0; monthIndex < months.length; monthIndex++) {
      const month = months[monthIndex];

      for (let orderIndex = 0; orderIndex < 12; orderIndex++) {
        const index = monthIndex * 12 + orderIndex;

        const orderNumber = `DEMO-2026-${String(index + 29).padStart(3, "0")}`;

        const customerName = customers[index % customers.length];

        const product = products[index % products.length];

        const quantity = 2 + ((index * 7) % 35);

        const day = 2 + ((index * 3) % 25);

        const createdAt = new Date(
          2026,
          month.month - 1,
          day,
          10 + (index % 8),
          30
        );

        const deliveryDate = new Date(
          2026,
          month.month - 1,
          day + 7
        );

        const orderData = {
          orderNumber,
          customer: null,
          customerName,
          productName: product.productName,
          quantity,
          deliveryDate,
          amount: quantity * Number(product.price),
          status: statuses[index % statuses.length],
          createdAt,
          updatedAt: createdAt,
        };

        await Order.collection.updateOne(
          { orderNumber },
          {
            $set: orderData,
          },
          {
            upsert: true,
          }
        );

        createdCount++;
      }

      console.log(`${month.name}: 12 orders added.`);
    }

    const totalDemoOrders = await Order.countDocuments({
      orderNumber: /^DEMO-/,
    });

    console.log("--------------------------------");
    console.log("ADDITIONAL DEMO DATA COMPLETED");
    console.log("--------------------------------");
    console.log("New orders added:", createdCount);
    console.log("Total demo orders:", totalDemoOrders);
    console.log("Months: June - December 2026");
    console.log("Products used:", products.length);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Seeding error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

addMoreDemoOrders();

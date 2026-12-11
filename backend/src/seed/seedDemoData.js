
import mongoose from "mongoose";
import dotenv from "dotenv";

import Product from "../models/Product.js";
import Inventory from "../models/Inventory.js";
import Order from "../models/Order.js";

dotenv.config();

const products = [
  {
    productName: "Premium Cotton Fabric",
    description: "Handwoven natural cotton fabric.",
    category: "Textiles",
    sku: "TEX-001",
    price: 450,
    stock: 180,
    unit: "Meters",
  },
  {
    productName: "Traditional Silk Saree",
    description: "Traditional artisan silk saree.",
    category: "Textiles",
    sku: "TEX-002",
    price: 4500,
    stock: 35,
    unit: "Pieces",
  },
  {
    productName: "Handwoven Cotton Bedsheet",
    description: "Handwoven cotton bedsheet.",
    category: "Textiles",
    sku: "TEX-003",
    price: 1200,
    stock: 65,
    unit: "Pieces",
  },
  {
    productName: "Natural Jute Table Runner",
    description: "Eco-friendly handcrafted table runner.",
    category: "Textiles",
    sku: "TEX-004",
    price: 550,
    stock: 90,
    unit: "Pieces",
  },
  {
    productName: "Handcrafted Terracotta Vase",
    description: "Traditional handmade terracotta vase.",
    category: "Handicrafts",
    sku: "HAN-001",
    price: 850,
    stock: 45,
    unit: "Pieces",
  },
  {
    productName: "Wooden Carved Wall Decor",
    description: "Hand-carved wooden wall decoration.",
    category: "Handicrafts",
    sku: "HAN-002",
    price: 1500,
    stock: 25,
    unit: "Pieces",
  },
  {
    productName: "Bamboo Handcrafted Basket",
    description: "Traditional woven bamboo basket.",
    category: "Handicrafts",
    sku: "HAN-003",
    price: 400,
    stock: 75,
    unit: "Pieces",
  },
  {
    productName: "Traditional Clay Lamp Set",
    description: "Handmade decorative clay lamps.",
    category: "Handicrafts",
    sku: "HAN-004",
    price: 300,
    stock: 120,
    unit: "Sets",
  },
  {
    productName: "Handmade Wooden Toys",
    description: "Traditional handcrafted wooden toys.",
    category: "Handicrafts",
    sku: "HAN-005",
    price: 650,
    stock: 50,
    unit: "Pieces",
  },
  {
    productName: "Handcrafted Ceramic Dinner Set",
    description: "Artisan ceramic dinnerware set.",
    category: "Home & Kitchen",
    sku: "HOM-001",
    price: 2200,
    stock: 30,
    unit: "Sets",
  },
  {
    productName: "Terracotta Water Pot",
    description: "Natural handmade clay water pot.",
    category: "Home & Kitchen",
    sku: "HOM-002",
    price: 500,
    stock: 55,
    unit: "Pieces",
  },
  {
    productName: "Bamboo Serving Tray",
    description: "Handmade bamboo serving tray.",
    category: "Home & Kitchen",
    sku: "HOM-003",
    price: 750,
    stock: 40,
    unit: "Pieces",
  },
  {
    productName: "Reusable Jute Shopping Bag",
    description: "Reusable eco-friendly jute bag.",
    category: "Eco Products",
    sku: "ECO-001",
    price: 250,
    stock: 200,
    unit: "Pieces",
  },
  {
    productName: "Natural Coir Doormat",
    description: "Handmade natural coir doormat.",
    category: "Eco Products",
    sku: "ECO-002",
    price: 450,
    stock: 85,
    unit: "Pieces",
  },
  {
    productName: "Bamboo Eco Bottle",
    description: "Reusable handcrafted bamboo bottle.",
    category: "Eco Products",
    sku: "ECO-003",
    price: 600,
    stock: 70,
    unit: "Pieces",
  },
  {
    productName: "Palm Leaf Storage Box",
    description: "Traditional palm leaf storage box.",
    category: "Eco Products",
    sku: "ECO-004",
    price: 350,
    stock: 95,
    unit: "Pieces",
  },
];

const inventory = [
  {
    productName: "Raw Cotton",
    category: "Textile Raw Material",
    sku: "RAW-001",
    quantity: 500,
    unit: "Kg",
    reorderLevel: 100,
    unitPrice: 180,
    supplier: "Coimbatore Cotton Suppliers",
    location: "Warehouse A",
  },
  {
    productName: "Silk Yarn",
    category: "Textile Raw Material",
    sku: "RAW-002",
    quantity: 80,
    unit: "Kg",
    reorderLevel: 30,
    unitPrice: 950,
    supplier: "Traditional Silk Traders",
    location: "Warehouse A",
  },
  {
    productName: "Natural Clay",
    category: "Pottery Material",
    sku: "RAW-003",
    quantity: 250,
    unit: "Kg",
    reorderLevel: 75,
    unitPrice: 25,
    supplier: "Local Clay Suppliers",
    location: "Warehouse B",
  },
  {
    productName: "Bamboo Sticks",
    category: "Craft Material",
    sku: "RAW-004",
    quantity: 120,
    unit: "Pieces",
    reorderLevel: 40,
    unitPrice: 100,
    supplier: "Bamboo Craft Suppliers",
    location: "Warehouse B",
  },
  {
    productName: "Wooden Planks",
    category: "Wood Material",
    sku: "RAW-005",
    quantity: 60,
    unit: "Pieces",
    reorderLevel: 20,
    unitPrice: 450,
    supplier: "Local Timber Suppliers",
    location: "Warehouse C",
  },
  {
    productName: "Jute Fibre",
    category: "Eco Raw Material",
    sku: "RAW-006",
    quantity: 12,
    unit: "Kg",
    reorderLevel: 25,
    unitPrice: 90,
    supplier: "Jute Material Traders",
    location: "Warehouse A",
  },
  {
    productName: "Natural Coir Fibre",
    category: "Eco Raw Material",
    sku: "RAW-007",
    quantity: 180,
    unit: "Kg",
    reorderLevel: 50,
    unitPrice: 65,
    supplier: "Coir Material Suppliers",
    location: "Warehouse C",
  },
  {
    productName: "Brass Sheets",
    category: "Metal Craft Material",
    sku: "RAW-008",
    quantity: 35,
    unit: "Sheets",
    reorderLevel: 15,
    unitPrice: 650,
    supplier: "Metal Craft Traders",
    location: "Warehouse B",
  },
];

// Four demo orders per month from June to December 2026.
// Customer names are displayed normally.
// The DEMO- prefix identifies these as demonstration records.
const orderEntries = [
  // JUNE
  ["Ananya Sharma", "TEX-001", 25, 6, 8, "Completed"],
  ["Rahul Nair", "HAN-001", 10, 6, 14, "Completed"],
  ["Priya Menon", "ECO-001", 40, 6, 19, "Completed"],
  ["Arjun Kumar", "HOM-002", 15, 6, 25, "Completed"],

  // JULY
  ["Meera Krishnan", "TEX-002", 5, 7, 4, "Completed"],
  ["Vikram Patel", "HAN-002", 8, 7, 11, "Completed"],
  ["Kavya Reddy", "ECO-002", 20, 7, 18, "Completed"],
  ["Sanjay Iyer", "HOM-001", 6, 7, 26, "Completed"],

  // AUGUST
  ["Divya Menon", "TEX-003", 12, 8, 3, "Completed"],
  ["Karthik Raj", "HAN-003", 18, 8, 10, "Completed"],
  ["Sneha Gupta", "ECO-003", 15, 8, 17, "Completed"],
  ["Aditya Rao", "HOM-003", 10, 8, 24, "Completed"],

  // SEPTEMBER
  ["Lakshmi Devi", "TEX-004", 20, 9, 5, "Completed"],
  ["Rohan Das", "HAN-004", 30, 9, 12, "Completed"],
  ["Nisha Thomas", "ECO-004", 25, 9, 19, "Completed"],
  ["Pranav Shah", "TEX-001", 35, 9, 26, "Completed"],

  // OCTOBER
  ["Aishwarya S", "HAN-005", 12, 10, 4, "Completed"],
  ["Manoj Kumar", "HOM-001", 8, 10, 11, "Completed"],
  ["Harini Raj", "TEX-002", 4, 10, 18, "In Production"],
  ["Naveen Kumar", "ECO-001", 50, 10, 25, "Completed"],

  // NOVEMBER
  ["Pooja Nair", "HAN-001", 15, 11, 3, "Completed"],
  ["Surya Prakash", "TEX-003", 20, 11, 10, "In Production"],
  ["Anjali Rao", "HOM-002", 12, 11, 17, "Pending"],
  ["Gokul Raj", "ECO-002", 30, 11, 24, "Completed"],

  // DECEMBER
  ["Keerthana M", "TEX-001", 30, 12, 2, "In Production"],
  ["Ramesh Babu", "HAN-003", 20, 12, 5, "Pending"],
  ["Shalini Devi", "ECO-003", 15, 12, 8, "Pending"],
  ["Madhan Kumar", "HOM-003", 10, 12, 10, "Pending"],
];

async function seedDemoData() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from your .env file.");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connected for demo data seeding.");

    // Seed finished products.
    for (const product of products) {
      await Product.findOneAndUpdate(
        { sku: product.sku },
        {
          $set: {
            ...product,
            isActive: true,
          },
        },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
        }
      );
    }

    console.log(`${products.length} finished products seeded.`);

    // Seed raw material inventory.
    for (const item of inventory) {
      await Inventory.findOneAndUpdate(
        { sku: item.sku },
        { $set: item },
        {
          upsert: true,
          returnDocument: "after",
          runValidators: true,
        }
      );
    }

    console.log(`${inventory.length} raw materials seeded.`);

    // Create a product price lookup.
    const priceMap = new Map(
      products.map((product) => [
        product.sku,
        product.price,
      ])
    );

    // Seed orders with dates distributed across seven months.
    for (let index = 0; index < orderEntries.length; index++) {
      const [
        customerName,
        sku,
        quantity,
        month,
        day,
        status,
      ] = orderEntries[index];

      const orderNumber = `DEMO-2026-${String(index + 1).padStart(3, "0")}`;

      const unitPrice = priceMap.get(sku);

      if (unitPrice === undefined) {
        throw new Error(`No product price found for ${sku}`);
      }

      const createdAt = new Date(2026, month - 1, day, 10, 30);

      const deliveryDate = new Date(
        2026,
        month - 1,
        day + 7
      );

      const product = products.find((item) => item.sku === sku);

      const orderData = {
        orderNumber,
        customer: null,
        customerName,
        productName: product.productName,
        quantity,
        deliveryDate,
        amount: quantity * unitPrice,
        status,
        createdAt,
        updatedAt: createdAt,
      };

      // Native collection update preserves the supplied historical dates.
      await Order.collection.updateOne(
        { orderNumber },
        {
          $set: orderData,
        },
        { upsert: true }
      );
    }

    console.log(`${orderEntries.length} demo orders seeded.`);

    console.log("--------------------------------");
    console.log("DEMO DATA SEEDING COMPLETED");
    console.log("--------------------------------");
    console.log("Products:", products.length);
    console.log("Raw materials:", inventory.length);
    console.log("Demo orders:", orderEntries.length);
    console.log("Order period: June - December 2026");
    console.log("Customer names: Realistic display names");
    console.log("Demo order prefix: DEMO-");
    console.log("--------------------------------");
  } catch (error) {
    console.error("Demo data seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDemoData();

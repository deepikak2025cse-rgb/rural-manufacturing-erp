import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import User from "../models/User.js";

dotenv.config();

const rl = readline.createInterface({ input: stdin, output: stdout });

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("\n=== RuralERP Admin Setup ===\n");

    const name = await rl.question("Admin name: ");
    const email = (await rl.question("Admin email: ")).trim().toLowerCase();
    const password = await rl.question("Admin password (minimum 12 characters): ");

    if (!name.trim() || !email || password.length < 12) {
      throw new Error("Enter a name, email and password of at least 12 characters.");
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      throw new Error("An account with this email already exists.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await User.create({
      name: name.trim(),
      email,
      passwordHash,
      role: "admin",
    });

    console.log("\nAdmin account created successfully!");
    console.log("Email:", email);
    console.log("Role: admin");
  } catch (error) {
    console.error("\nAdmin setup failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

createAdmin();


import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );
};

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

// JUDGE DEMO ADMIN LOGIN
router.post("/demo-login", async (req, res) => {
  try {
    const demoEmail = process.env.DEMO_ADMIN_EMAIL?.trim().toLowerCase();
    const demoPassword = process.env.DEMO_ADMIN_PASSWORD;
    const demoName = process.env.DEMO_ADMIN_NAME || "RuralERP Judge";

    if (!demoEmail || !demoPassword) {
      return res.status(503).json({
        success: false,
        message: "Demo login is not configured.",
      });
    }

    const { email, password } = req.body;

    if (
      !email?.trim() ||
      !password ||
      email.trim().toLowerCase() !== demoEmail ||
      password !== demoPassword
    ) {
      return res.status(401).json({
        success: false,
        message: "Invalid demo login credentials.",
      });
    }

    let user = await User.findOne({ email: demoEmail });

    // Create the demo admin account if it does not exist.
    if (!user) {
      const passwordHash = await bcrypt.hash(demoPassword, 12);

      try {
        user = await User.create({
          name: demoName,
          email: demoEmail,
          passwordHash,
          role: "admin",
        });
      } catch (createError) {
        // Handle simultaneous first-time demo logins.
        if (createError.code !== 11000) {
          throw createError;
        }

        user = await User.findOne({ email: demoEmail });
      }
    }

    if (!user || user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Demo account is not configured as an admin.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Judge demo login successful!",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Demo login error:", error);

    return res.status(500).json({
      success: false,
      message: "Demo login failed. Please try again.",
    });
  }
});

// CUSTOMER REGISTRATION
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    const cleanName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[a-zA-Z]+(?:\s+[a-zA-Z]+)*$/.test(cleanName)) {
      return res.status(400).json({
        success: false,
        message: "Name must contain only letters and spaces.",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: cleanName,
      email: normalizedEmail,
      passwordHash,
      role: "customer",
    });

    const token = generateToken(user);

    return res.status(201).json({
      success: true,
      message: "Customer account created successfully!",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
});

// NORMAL LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: formatUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
});

export default router;

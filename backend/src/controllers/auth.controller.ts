import { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import generateToken from "../utils/generateToken.js";


export const register: RequestHandler = async (req, res) => {
  try {
    const { name, email, password, interests } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      interests,
      role: "user",
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        interests: user.interests,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Registration failed",
    });
  }
};


export const login: RequestHandler = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Login failed",
    });
  }
};

const DEMO_ACCOUNTS = {
  user: {
    name: "Tester User",
    email: "tester.user@securenotes.app",
    password: "TesterUser@123",
    role: "user" as const,
    interests: ["notes", "productivity"],
  },
  admin: {
    name: "Tester Admin",
    email: "tester.admin@securenotes.app",
    password: "TesterAdmin@123",
    role: "admin" as const,
    interests: ["security", "management"],
  },
};

export const demoLogin: RequestHandler = async (req, res) => {
  try {
    const role = req.body.role as keyof typeof DEMO_ACCOUNTS;
    const preset = DEMO_ACCOUNTS[role];

    let user = await User.findOne({ email: preset.email });
    if (!user) {
      const hashedPassword = await bcrypt.hash(preset.password, 12);
      user = await User.create({
        name: preset.name,
        email: preset.email,
        password: hashedPassword,
        role: preset.role,
        interests: preset.interests,
      });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: "Demo login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        interests: user.interests,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Demo login failed",
    });
  }
};

export const getMe: RequestHandler = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user?._id,
      name: req.user?.name,
      email: req.user?.email,
      role: req.user?.role,
      interests: req.user?.interests,
    },
  });
};
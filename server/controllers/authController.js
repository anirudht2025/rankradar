import bcrypt from "bcrypt";
import { Users as User } from "../models/Users.js";
import jwt from "jsonwebtoken";

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// CONTROLLER FOR REGISTERING USERS
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

// Register Users
export const register = async (req, res) => {
  try {
    // Get Data from Request
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create User
    const user = await User.create({ name, email, password: hashedPassword });

    // Generate Token
    const token = generateToken(user._id);
    const { password: _, ...safeUser } = user.toObject();
    res.status(201).json({
      success: true,
      token,
      user: safeUser,
    });
  } catch (error) {
    console.log("Register error: ", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// CONTROLLER FOR LOGIN
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

// Login Users
export const login = async (req, res) => {
  try {
    // Get Data from Request
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // Check if user already exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Compare Password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    // Generate Token
    const token = generateToken(user._id);
    const { password: _, ...safeUser } = user.toObject();
    res.status(200).json({
      success: true,
      token,
      user: safeUser,
    });
  } catch (error) {
    console.log("Login error: ", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// CONTROLLER FOR LOGOUT
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

// Logout Users
export const logout = async (req, res) => {
  try {
    res
      .status(200)
      .json({ success: true, message: "User logged out successfully" });
  } catch (error) {
    console.log("Logout error: ", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// CONTROLLER FOR CURRENT USER
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

export const getUser = async (req, res) => {
  try {
    // Find user by ID (from token)
    const user = await User.findById(req.userId).select("-password");
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.log("Current user error: ", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
// CONTROLLER FOR UPDATING USER PROFILE
// - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -

export const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Name is required" });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { name: name.trim() },
      { new: true },
    ).select("-password");

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({ success: true, user });
  } catch (error) {
    console.log("Update profile error: ", error.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

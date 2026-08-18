import bcrypt from "bcrypt";
import { findUserByEmail, insertUser } from "../models/users.model.js";
import { sendResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { generateAccessToken, generateRefreshToken } from "../utils/generateToken.js";

/**
 * POST /api/users/register
 * Register a new user.
 */
const registerUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // ── Input validation ──────────────────────────────────
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ApiError(400, "Invalid email format");
    }

    if (password.length < 8) {
      throw new ApiError(400, "Password must be at least 8 characters");
    }

    // ── Duplicate check ───────────────────────────────────
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      throw new ApiError(409, "Email is already registered");
    }

    // ── Create user ───────────────────────────────────────
    const newUser = await insertUser(email, password);

    // Never return the password hash to the client
    const { password: _, ...userWithoutPassword } = newUser;

    return sendResponse(res, 201, "User registered successfully", userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/users/login
 * Authenticate a user and issue JWT tokens.
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // ── Input validation ──────────────────────────────────
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }

    // ── Find user ─────────────────────────────────────────
    const user = await findUserByEmail(email);
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }

    // ── Verify password ───────────────────────────────────
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }

    // ── Generate tokens ───────────────────────────────────
    const accessToken = generateAccessToken({  email: user.email });
    const refreshToken = generateRefreshToken({ email: user.email });

    // ── Set tokens as httpOnly cookies ─────────────────────
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // ── Send response (never expose password hash) ────────
    const { password: _, ...userWithoutPassword } = user;

    return sendResponse(res, 200, "Login successful",userWithoutPassword ,accessToken);
  } catch (error) {
    next(error);
  }
};

/**
 * POST /logout
 * Log out the current user.
 * Success → 200 { success, message }
 * Unauth  → 401 (handled by verifyToken middleware)
 * Error   → 500 (caught by global errorHandler)
 */
const logoutUser = async (req, res, next) => {
  try {
    // ── Clear both token cookies ───────────────────────────
    // Options must match the ones used when the cookie was set
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: false,
    });

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: false,
    });

    return sendResponse(res, 200, "Logged out successfully");
  } catch (error) {
    next(error);
  }
};

export { registerUser, loginUser, logoutUser };
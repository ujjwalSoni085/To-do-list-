import bcrypt from "bcryptjs";
import crypto from "crypto";
import { Request, Response } from "express";
import { IUser, User } from "../models/User";
import { asyncHandler } from "../utils/async-handler";
import { AppError } from "../utils/app-error";
import { createJwtToken } from "../utils/jwt";
import { env } from "../config/env";

const SALT_ROUNDS = 10;

const sanitizeUser = (user: IUser) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const signup = asyncHandler(async (req, res: Response) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    throw new AppError("Name, email, and password are required", 400);
  }

  const normalizedEmail = email.toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new AppError("Email already exists", 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await User.create({ name, email: normalizedEmail, passwordHash });
  const token = createJwtToken({ id: user.id, email: user.email });

  return res.status(201).json({
    success: true,
    data: { user: sanitizeUser(user), token },
  });
});

export const login = asyncHandler(async (req, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new AppError("Invalid credentials", 401);
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    throw new AppError("Invalid credentials", 401);
  }

  const token = createJwtToken({ id: user.id, email: user.email });

  return res.json({
    success: true,
    data: { user: sanitizeUser(user), token },
  });
});

export const forgotPassword = asyncHandler(async (req, res: Response) => {
  const { email } = req.body;

  if (!email) {
    throw new AppError("Email is required", 400);
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new AppError("No account found with that email", 404);
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const hashedToken = crypto.createHash("sha256").update(rawToken).digest("hex");

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = new Date(Date.now() + env.resetTokenExpiryMinutes * 60 * 1000);
  await user.save();

  return res.json({
    success: true,
    message: "Reset token generated. Provide this token to reset your password.",
    data: { resetToken: rawToken },
  });
});

export const resetPassword = asyncHandler(async (req, res: Response) => {
  const { token, password } = req.body;

  if (!token || !password) {
    throw new AppError("Token and new password are required", 400);
  }

  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  });

  if (!user) {
    throw new AppError("Invalid or expired reset token", 400);
  }

  user.passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;
  await user.save();

  return res.json({
    success: true,
    message: "Password updated successfully",
  });
});

export const currentUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError("Unauthorized", 401);
  }

  const user = await User.findById(req.user.id);

  if (!user) {
    throw new AppError("User not found", 404);
  }

  return res.json({
    success: true,
    data: { user: sanitizeUser(user) },
  });
});


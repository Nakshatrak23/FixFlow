
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "node:crypto";
import User from "../models/User.js";
import type { RegisterInput, LoginInput } from "../validators/auth.validator.js";



const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";

const generateAccessToken = (userId: string, role: string): string => {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is missing from .env");
  }

  return jwt.sign({ userId, role }, secret, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
  });
};


const generateRefreshToken = (userId: string): string => {
  const secret = process.env.REFRESH_TOKEN_SECRET;

  if (!secret) {
    throw new Error("REFRESH_TOKEN_SECRET is missing from .env");
  }

  return jwt.sign({ userId }, secret, {
    expiresIn: REFRESH_TOKEN_EXPIRY,
  });
};
const hashToken = (token: string): string => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export const registerUser = async (input: RegisterInput) => {
  const existingUser = await User.findOne({ email: input.email });

  if (existingUser) {
    throw new Error("An account with this email already exists");
  }

  const hashedPassword = await bcrypt.hash(input.password, 12);

  const user = await User.create({
    name: input.name,
    email: input.email,
    password: hashedPassword,
    role: "REPORTER",
  });

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};

export const loginUser = async (input: LoginInput) => {
  const user = await User.findOne({ email: input.email }).select("+password");

  if (!user || !user.isActive) {
    throw new Error("Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.password
  );

  if (!passwordMatches) {
    throw new Error("Invalid email or password");
  }

  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};
export const refreshUserToken = async (token: string) => {
  const secret = process.env.REFRESH_TOKEN_SECRET;

  if (!secret) {
    throw new Error("REFRESH_TOKEN_SECRET is missing from .env");
  }

  // Verify the refresh token
  const decoded = jwt.verify(token, secret) as {
    userId: string;
  };

  // Find the user and their stored refresh token hash
  const user = await User.findById(decoded.userId).select(
    "+refreshTokenHash"
  );

  if (!user || !user.isActive || !user.refreshTokenHash) {
    throw new Error("Invalid refresh token");
  }

  // Compare the received token with the stored hash
  const incomingTokenHash = hashToken(token);

  if (incomingTokenHash !== user.refreshTokenHash) {
    throw new Error("Invalid refresh token");
  }

  // Generate new tokens
  const accessToken = generateAccessToken(user.id, user.role);
  const refreshToken = generateRefreshToken(user.id);

  // Rotate the refresh token hash
  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    accessToken,
    refreshToken,
  };
};
export const logoutUser = async (token: string) => {
  const secret = process.env.REFRESH_TOKEN_SECRET;

  if (!secret) {
    throw new Error("REFRESH_TOKEN_SECRET is missing from .env");
  }

  const decoded = jwt.verify(token, secret) as {
    userId: string;
  };

  const user = await User.findById(decoded.userId).select(
    "+refreshTokenHash"
  );

  if (user) {
    user.refreshTokenHash = null;
    await user.save();
  }

  return true;
};
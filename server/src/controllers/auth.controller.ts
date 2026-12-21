import type { AuthRequest } from "../middleware/auth.middleware.js";
import User from "../models/User.js";
import type { Request, Response } from "express";
import {
  registerUser,
  loginUser,
  refreshUserToken,
  logoutUser,
} from "../services/auth.service.js";
import {
  registerSchema,
  loginSchema,
} from "../validators/auth.validator.js";


const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: (process.env.NODE_ENV === "production" ? "none" : "strict") as "none" | "strict",
  path: "/",
};


const sendAuthResponse = (
  res: Response,
  result: Awaited<ReturnType<typeof registerUser>>
) => {
  res.cookie("accessToken", result.accessToken, {
    ...cookieOptions,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie("refreshToken", result.refreshToken, {
    ...cookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json({
    success: true,
    message: "Authentication successful",
    data: {
      user: result.user,
    },
  });
};

export const register = async (req: Request, res: Response) => {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid registration details",
        errors: validation.error.issues,
      });
    }

    const result = await registerUser(validation.data);

    return sendAuthResponse(res, result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed";

    const statusCode = message.includes("already exists") ? 409 : 500;

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid login details",
        errors: validation.error.issues,
      });
    }

    const result = await loginUser(validation.data);

    return sendAuthResponse(res, result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Login failed";

    const statusCode =
      message === "Invalid email or password" ? 401 : 500;

    return res.status(statusCode).json({
      success: false,
      message,
    });
  }
};


export const getCurrentUser = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const user = await User.findById(req.user?.userId);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch user",
    });
  }
};
export const refresh = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing. Please log in.",
      });
    }

    const result = await refreshUserToken(refreshToken);

    return sendAuthResponse(res, result);
  } catch {
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(401).json({
      success: false,
      message: "Invalid or expired refresh token. Please log in again.",
    });
  }
};
export const logout = async (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      await logoutUser(refreshToken);
    }

    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch {
    res.clearCookie("accessToken", cookieOptions);
    res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  }
};

import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { getDashboardStats } from "../services/dashboard.service.js";

export const getDashboardStatsController = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const stats = await getDashboardStats(req.user.userId);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully",
      data: stats,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard statistics",
    });
  }
};

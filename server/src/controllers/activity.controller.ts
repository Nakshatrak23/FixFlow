
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import { getBugActivities } from "../services/activity.service.js";

export const getBugActivitiesController = async (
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

    const activities = await getBugActivities(
      req.params.id as string,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      count: activities.length,
      data: activities,
    });
  } catch (error: any) {
    console.error("Get bug activities error:", error);

    const statusCode =
      error.message === "Bug not found" ? 404 :
      error.message === "You are not authorized to view activities" ? 403 :
      500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to retrieve activities",
    });
  }
};

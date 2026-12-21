
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import {
  createBug,
  getAllBugs,
  getBugById,
  updateBug,
  updateBugStatus,
} from "../services/bug.service.js";
import {
  createBugSchema,
  updateBugSchema,
  updateBugStatusSchema,
} from "../validators/bug.validator.js";

export const createBugController = async (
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

    const validatedData = createBugSchema.parse(req.body);

    const bug = await createBug(
      validatedData,
      req.user.userId
    );

    return res.status(201).json({
      success: true,
      message: "Bug created successfully",
      data: bug,
    });
  } catch (error: any) {
    console.error("Create bug error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create bug",
    });
  }
};

export const getAllBugsController = async (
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

    const status = req.query.status as string | undefined;
    const priority = req.query.priority as string | undefined;
    const search = req.query.search as string | undefined;

    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    const result = await getAllBugs(req.user.userId, {
      status,
      priority,
      search,
      page,
      limit,
    });

    return res.status(200).json({
      success: true,
      count: result.bugs.length,
      pagination: result.pagination,
      data: result.bugs,
    });
  } catch (error) {
    console.error("Get all bugs error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve bugs",
    });
  }
};

export const getBugByIdController = async (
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

    const bug = await getBugById(
      req.params.id as string,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      data: bug,
    });
  } catch (error: any) {
    console.error("Get bug by ID error:", error);

    const statusCode =
      error.message === "Bug not found" ? 404 :
      error.message === "You are not authorized to view this bug" ? 403 :
      500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to retrieve bug",
    });
  }
};


export const updateBugController = async (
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

    const validatedData = updateBugSchema.parse(req.body);

    const bug = await updateBug(
      req.params.id as string,
      req.user.userId,
      validatedData
    );

    return res.status(200).json({
      success: true,
      message: "Bug updated successfully",
      data: bug,
    });
  } catch (error: any) {
    console.error("Update bug error:", error);

    const permissionErrors = [
      "You are not authorized to update this bug",
      "You are not authorized to edit this bug",
      "Reporters cannot edit bugs",
      "Developers can only edit bugs assigned to them",
      "Developers cannot reassign bugs",
    ];

    const validationErrors = [
      "Assigned user not found or inactive",
      "Bugs can only be assigned to developers",
      "Developer must belong to this project",
    ];

    const statusCode =
      error.message === "Bug not found" ? 404 :
      permissionErrors.includes(error.message) ? 403 :
      validationErrors.includes(error.message) ? 400 :
      error.name === "ZodError" ? 400 :
      500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update bug",
    });
  }
};

export const updateBugStatusController = async (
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

    const validatedData = updateBugStatusSchema.parse(req.body);

    const bug = await updateBugStatus(
      req.params.id as string,
      req.user.userId,
      validatedData.status
    );

    return res.status(200).json({
      success: true,
      message: "Bug status updated successfully",
      data: bug,
    });
  } catch (error: any) {
    console.error("Update bug status error:", error);

    const statusCode =
      error.message === "Bug not found" ? 404 :
      error.message === "You are not authorized to update this bug" ? 403 :
      error.name === "ZodError" ||
      error.message.startsWith("Cannot change status") ? 400 :
      500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to update bug status",
    });
  }
};

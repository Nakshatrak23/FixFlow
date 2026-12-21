
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import {
  createProject,
  getProjectDevelopers,
} from "../services/project.service.js";
import { createProjectSchema } from "../validators/project.validator.js";

export const createProjectController = async (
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

    const validatedData = createProjectSchema.parse(req.body);

    const project = await createProject(
      validatedData,
      req.user.userId
    );

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error: any) {
    return res.status(error.name === "ZodError" ? 400 : 400).json({
      success: false,
      message: error.message || "Failed to create project",
    });
  }
};

export const getProjectDevelopersController = async (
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

    const developers = await getProjectDevelopers(
      req.params.id as string,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      count: developers.length,
      data: developers,
    });
  } catch (error: any) {
    return res.status(
      error.message === "Project not found or access denied" ? 403 : 500
    ).json({
      success: false,
      message: error.message || "Failed to fetch developers",
    });
  }
};

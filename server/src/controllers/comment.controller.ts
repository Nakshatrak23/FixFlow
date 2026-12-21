
import type { Response } from "express";
import type { AuthRequest } from "../middleware/auth.middleware.js";
import {
  createComment,
  getBugComments,
} from "../services/comment.service.js";
import { createCommentSchema } from "../validators/comment.validator.js";

export const createCommentController = async (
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

    const validatedData = createCommentSchema.parse(req.body);

    const comment = await createComment(
      req.params.id as string,
      req.user.userId,
      validatedData
    );

    return res.status(201).json({
      success: true,
      message: "Comment added successfully",
      data: comment,
    });
  } catch (error: any) {
    console.error("Create comment error:", error);

    const statusCode =
      error.message === "Bug not found" ? 404 :
      error.message === "You are not authorized to comment on this bug" ? 403 :
      error.name === "ZodError" ? 400 :
      500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to add comment",
    });
  }
};

export const getBugCommentsController = async (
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

    const comments = await getBugComments(
      req.params.id as string,
      req.user.userId
    );

    return res.status(200).json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error: any) {
    console.error("Get comments error:", error);

    const statusCode =
      error.message === "Bug not found" ? 404 :
      error.message === "You are not authorized to view comments" ? 403 :
      500;

    return res.status(statusCode).json({
      success: false,
      message: error.message || "Failed to retrieve comments",
    });
  }
};


import { Router } from "express";
import {
  createCommentController,
  getBugCommentsController,
} from "../controllers/comment.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/:id/comments", authenticate, createCommentController);
router.get("/:id/comments", authenticate, getBugCommentsController);

export default router;

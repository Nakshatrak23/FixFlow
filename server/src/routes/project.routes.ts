
import { Router } from "express";
import {
  createProjectController,
  getProjectDevelopersController,
} from "../controllers/project.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";

const router = Router();

// Only Admins can create projects
router.post(
  "/",
  authenticate,
  authorizeRoles("ADMIN"),
  createProjectController
);

// Get active developers belonging to a project
router.get(
  "/:id/developers",
  authenticate,
  getProjectDevelopersController
);

export default router;

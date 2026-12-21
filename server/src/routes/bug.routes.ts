
import { Router } from "express";
import {
  createBugController,
  getAllBugsController,
  getBugByIdController,
  updateBugController,
  updateBugStatusController,
} from "../controllers/bug.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.post("/", authenticate, createBugController);
router.get("/", authenticate, getAllBugsController);
router.get("/:id", authenticate, getBugByIdController);
router.put("/:id", authenticate, updateBugController);
router.patch("/:id/status", authenticate, updateBugStatusController);

export default router;

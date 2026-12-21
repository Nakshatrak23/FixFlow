
import { Router } from "express";
import { getBugActivitiesController } from "../controllers/activity.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/:id/activities", authenticate, getBugActivitiesController);

export default router;


import { Router } from "express";

import { protect, adminOnly } from "../middleware/auth.middleware.js";

import {
  getAdminOverview,
  getAdminUsers,
  updateAdminUser,
  getAdminCMS,
  createCMSContent,
  updateCMSContent,
  deleteCMSContent,
  getAdminAnalytics,
  getAdminVisitors,
} from "../controllers/admin.controller.js";

const router = Router();

router.use(protect, adminOnly);

router.get("/overview", getAdminOverview);

router.get("/users", getAdminUsers);
router.patch("/users/:id", updateAdminUser);

router.get("/cms", getAdminCMS);
router.post("/cms", createCMSContent);
router.patch("/cms/:id", updateCMSContent);
router.delete("/cms/:id", deleteCMSContent);

router.get("/analytics", getAdminAnalytics);
router.get("/visitors", getAdminVisitors);

export default router;

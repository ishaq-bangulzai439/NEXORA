import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  register,
  login,
  adminLogin,
} from "../controllers/auth.controller.js";

const router = Router();

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many admin login attempts. Please try again in 15 minutes.",
  },
});

router.post("/register", register);
router.post("/login", login);
router.post("/admin/login", adminLoginLimiter, adminLogin);

export default router;
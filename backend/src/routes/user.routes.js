
import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";
import { updateProfile } from "../controllers/user.controller.js";

const router = Router();

router.get("/profile", protect, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Authenticated user profile",
    user: req.user,
  });
});

router.patch("/profile", protect, updateProfile);

export default router;

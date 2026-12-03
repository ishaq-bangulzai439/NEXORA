import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
} from "../controllers/project.controller.js";

const router = Router();

router.use(protect);

router.route("/")
  .post(createProject)
  .get(getProjects);

router.route("/:id")
  .get(getProject)
  .patch(updateProject)
  .delete(deleteProject);

export default router;
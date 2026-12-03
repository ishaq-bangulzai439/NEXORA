import { Router } from "express";
import { protect } from "../middleware/auth.middleware.js";

import {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
} from "../controllers/task.controller.js";

const router = Router();

router.use(protect);

router.route("/")
  .post(createTask)
  .get(getTasks);

router.route("/:id")
  .get(getTask)
  .patch(updateTask)
  .delete(deleteTask);

export default router;
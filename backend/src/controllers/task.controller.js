import { z } from "zod";
import prisma from "../config/prisma.js";

const taskSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(2000).optional().nullable(),
  projectId: z.string().optional().nullable(),
  status: z.enum(["TODO", "IN_PROGRESS", "COMPLETED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  dueDate: z.string().datetime().optional().nullable(),
});

const updateTaskSchema = taskSchema.partial();

function pagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));
  return { page, limit, skip: (page - 1) * limit };
}

// CREATE TASK
export async function createTask(req, res) {
  try {
    const validation = taskSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid task details",
        errors: validation.error.issues,
      });
    }

    const data = { ...validation.data };

    if (data.projectId) {
      const project = await prisma.project.findFirst({
        where: { id: data.projectId, ownerId: req.user.id },
        select: { id: true },
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }
    }

    if (data.dueDate) data.dueDate = new Date(data.dueDate);

    const task = await prisma.task.create({
      data: {
        ...data,
        ownerId: req.user.id,
        completedAt: data.status === "COMPLETED" ? new Date() : null,
      },
      include: { project: { select: { id: true, name: true } } },
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("Create task error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create task",
    });
  }
}

// GET OWN TASKS
export async function getTasks(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);
    const where = { ownerId: req.user.id };

    if (["TODO", "IN_PROGRESS", "COMPLETED"].includes(req.query.status)) {
      where.status = req.query.status;
    }

    if (["LOW", "MEDIUM", "HIGH", "URGENT"].includes(req.query.priority)) {
      where.priority = req.query.priority;
    }

    if (req.query.projectId) where.projectId = String(req.query.projectId);

    if (req.query.search) {
      where.title = {
        contains: String(req.query.search).slice(0, 100),
        mode: "insensitive",
      };
    }

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        include: { project: { select: { id: true, name: true } } },
      }),
      prisma.task.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch tasks",
    });
  }
}

// GET ONE TASK
export async function getTask(req, res) {
  try {
    const task = await prisma.task.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      include: { project: { select: { id: true, name: true } } },
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.status(200).json({ success: true, task });
  } catch (error) {
    console.error("Get task error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch task",
    });
  }
}

// UPDATE TASK
export async function updateTask(req, res) {
  try {
    const validation = updateTaskSchema.safeParse(req.body);

    if (!validation.success || Object.keys(validation.data || {}).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide valid task details to update",
        errors: validation.success ? [] : validation.error.issues,
      });
    }

    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const data = { ...validation.data };

    if (data.projectId) {
      const project = await prisma.project.findFirst({
        where: { id: data.projectId, ownerId: req.user.id },
        select: { id: true },
      });

      if (!project) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }
    }

    if (data.dueDate) data.dueDate = new Date(data.dueDate);

    if (data.status === "COMPLETED") {
      data.completedAt = new Date();
    } else if (data.status && data.status !== "COMPLETED") {
      data.completedAt = null;
    }

    const task = await prisma.task.update({
      where: { id: existing.id },
      data,
      include: { project: { select: { id: true, name: true } } },
    });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    console.error("Update task error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update task",
    });
  }
}

// DELETE TASK
export async function deleteTask(req, res) {
  try {
    const existing = await prisma.task.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await prisma.task.delete({ where: { id: existing.id } });

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete task error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete task",
    });
  }
}
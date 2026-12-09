import { z } from "zod";
import prisma from "../config/prisma.js";

const projectSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000).optional().nullable(),
    client: z.string().trim().max(120).optional().nullable(),
  progress: z.number().int().min(0).max(100).optional(),
  status: z.enum(["PLANNING", "IN_PROGRESS", "COMPLETED", "ON_HOLD"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  dueDate: z.string().datetime().optional().nullable(),
  tags: z.array(z.string().trim().min(1).max(30)).max(20).optional(),
});

const updateProjectSchema = projectSchema.partial();

function pagination(query) {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, Number.parseInt(query.limit, 10) || 10));

  return { page, limit, skip: (page - 1) * limit };
}

// CREATE PROJECT
export async function createProject(req, res) {
  try {
    const validation = projectSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid project details",
        errors: validation.error.issues,
      });
    }

    const data = { ...validation.data };

    if (data.dueDate) data.dueDate = new Date(data.dueDate);

    const project = await prisma.project.create({
      data: {
        ...data,
        ownerId: req.user.id,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("Create project error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create project",
    });
  }
}

// GET ALL OWN PROJECTS
export async function getProjects(req, res) {
  try {
    const { page, limit, skip } = pagination(req.query);

    const where = { ownerId: req.user.id };

    if (["PLANNING", "IN_PROGRESS", "COMPLETED", "ON_HOLD"].includes(req.query.status)) {
      where.status = req.query.status;
    }

    if (["LOW", "MEDIUM", "HIGH", "URGENT"].includes(req.query.priority)) {
      where.priority = req.query.priority;
    }

    if (req.query.search) {
      where.name = {
        contains: String(req.query.search).slice(0, 100),
        mode: "insensitive",
      };
    }

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        include: { _count: { select: { tasks: true } } },
      }),
      prisma.project.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch projects",
    });
  }
}

// GET ONE PROJECT
export async function getProject(req, res) {
  try {
    const project = await prisma.project.findFirst({
      where: {
        id: req.params.id,
        ownerId: req.user.id,
      },
      include: {
        tasks: { orderBy: { createdAt: "desc" } },
        _count: { select: { tasks: true } },
      },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    return res.status(200).json({ success: true, project });
  } catch (error) {
    console.error("Get project error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch project",
    });
  }
}

// UPDATE PROJECT
export async function updateProject(req, res) {
  try {
    const validation = updateProjectSchema.safeParse(req.body);

    if (!validation.success || Object.keys(validation.data || {}).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide valid project details to update",
        errors: validation.success ? [] : validation.error.issues,
      });
    }

    const existing = await prisma.project.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const data = { ...validation.data };
    if (data.dueDate) data.dueDate = new Date(data.dueDate);

    const project = await prisma.project.update({
      where: { id: existing.id },
      data,
    });

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update project",
    });
  }
}

// DELETE PROJECT
export async function deleteProject(req, res) {
  try {
    const existing = await prisma.project.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await prisma.project.delete({ where: { id: existing.id } });

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete project",
    });
  }
}
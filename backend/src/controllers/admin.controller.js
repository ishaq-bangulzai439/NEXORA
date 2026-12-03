
import { z } from "zod";
import prisma from "../config/prisma.js";

const contentSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/),
  title: z.string().trim().min(2).max(150),
  content: z.unknown(),
  isPublished: z.boolean().optional(),
});

const userUpdateSchema = z.object({
  role: z.enum(["USER", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: "At least one field is required" }
);

// ADMIN OVERVIEW
export async function getAdminOverview(req, res) {
  try {
    const [
      users,
      activeUsers,
      projects,
      tasks,
      visitors,
      content,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.project.count(),
      prisma.task.count(),
      prisma.visitorEvent.count(),
      prisma.cMSContent.count(),
    ]);

    return res.json({
      success: true,
      overview: {
        users,
        activeUsers,
        projects,
        tasks,
        visitors,
        cmsPages: content,
      },
    });
  } catch (error) {
    console.error("Admin overview error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load admin overview",
    });
  }
}

// GET ALL USERS
export async function getAdminUsers(req, res) {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
    );

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
        },
      }),
      prisma.user.count(),
    ]);

    return res.json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      users,
    });
  } catch (error) {
    console.error("Admin users error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch users",
    });
  }
}

// UPDATE USER ROLE / STATUS
export async function updateAdminUser(req, res) {
  try {
    const validation = userUpdateSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid user update",
        errors: validation.error.flatten(),
      });
    }

    if (req.params.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own admin account here",
      });
    }

    const existing = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = await prisma.user.update({
      where: { id: existing.id },
      data: validation.data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        isVerified: true,
        updatedAt: true,
      },
    });

    return res.json({
      success: true,
      message: "User updated successfully",
      user,
    });
  } catch (error) {
    console.error("Admin user update error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update user",
    });
  }
}

// GET ALL CMS CONTENT
export async function getAdminCMS(req, res) {
  try {
    const pages = await prisma.cMSContent.findMany({
      orderBy: { updatedAt: "desc" },
    });

    return res.json({
      success: true,
      total: pages.length,
      pages,
    });
  } catch (error) {
    console.error("Admin CMS fetch error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch CMS content",
    });
  }
}

// CREATE CMS PAGE
export async function createCMSContent(req, res) {
  try {
    const validation = contentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid CMS content",
        errors: validation.error.flatten(),
      });
    }

    const page = await prisma.cMSContent.create({
      data: {
        ...validation.data,
        updatedById: req.user.id,
      },
    });

    return res.status(201).json({
      success: true,
      message: "CMS page created successfully",
      page,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A CMS page with this slug already exists",
      });
    }

    console.error("CMS create error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create CMS page",
    });
  }
}

// UPDATE CMS PAGE
export async function updateCMSContent(req, res) {
  try {
    const validation = contentSchema.partial().safeParse(req.body);

    if (
      !validation.success ||
      Object.keys(validation.data || {}).length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid CMS update",
        errors: validation.error?.flatten(),
      });
    }

    const existing = await prisma.cMSContent.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "CMS page not found",
      });
    }

    const page = await prisma.cMSContent.update({
      where: { id: req.params.id },
      data: {
        ...validation.data,
        updatedById: req.user.id,
      },
    });

    return res.json({
      success: true,
      message: "CMS page updated successfully",
      page,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "This CMS slug is already in use",
      });
    }

    console.error("CMS update error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update CMS page",
    });
  }
}

// DELETE CMS PAGE
export async function deleteCMSContent(req, res) {
  try {
    const existing = await prisma.cMSContent.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "CMS page not found",
      });
    }

    await prisma.cMSContent.delete({
      where: { id: req.params.id },
    });

    return res.json({
      success: true,
      message: "CMS page deleted successfully",
    });
  } catch (error) {
    console.error("CMS delete error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to delete CMS page",
    });
  }
}

// ADMIN ANALYTICS SUMMARY
export async function getAdminAnalytics(req, res) {
  try {
    const [
      totalVisits,
      authenticatedVisits,
      anonymousVisits,
      countries,
      topPages,
    ] = await Promise.all([
      prisma.visitorEvent.count(),
      prisma.visitorEvent.count({
        where: { userId: { not: null } },
      }),
      prisma.visitorEvent.count({
        where: { userId: null },
      }),
      prisma.visitorEvent.groupBy({
        by: ["country"],
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
      }),
      prisma.visitorEvent.groupBy({
        by: ["path"],
        _count: { id: true },
        orderBy: { _count: { id: "desc" } },
        take: 10,
      }),
    ]);

    return res.json({
      success: true,
      analytics: {
        totalVisits,
        authenticatedVisits,
        anonymousVisits,
        countries: countries.map((item) => ({
          country: item.country,
          visits: item._count.id,
        })),
        topPages: topPages.map((item) => ({
          path: item.path,
          visits: item._count.id,
        })),
      },
    });
  } catch (error) {
    console.error("Admin analytics error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load analytics",
    });
  }
}

// RECENT VISITOR EVENTS
export async function getAdminVisitors(req, res) {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 30)
    );

    const [visitors, total] = await Promise.all([
      prisma.visitorEvent.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { visitedAt: "desc" },
        select: {
          id: true,
          path: true,
          country: true,
          referrer: true,
          timezone: true,
          visitedAt: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.visitorEvent.count(),
    ]);

    return res.json({
      success: true,
      total,
      page,
      limit,
      visitors,
    });
  } catch (error) {
    console.error("Admin visitors error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch visitor records",
    });
  }
}

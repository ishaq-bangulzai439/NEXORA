import prisma from "../config/prisma.js";

export async function getDashboard(req, res) {
  try {
    const userId = req.user.id;
    const now = new Date();

    const [
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      pendingTasks,
      completedTasks,
      recentProjects,
      upcomingTasks,
    ] = await Promise.all([
      prisma.project.count({ where: { ownerId: userId } }),

      prisma.project.count({
        where: { ownerId: userId, status: "IN_PROGRESS" },
      }),

      prisma.project.count({
        where: { ownerId: userId, status: "COMPLETED" },
      }),

      prisma.task.count({ where: { ownerId: userId } }),

      prisma.task.count({
        where: { ownerId: userId, status: { in: ["TODO", "IN_PROGRESS"] } },
      }),

      prisma.task.count({
        where: { ownerId: userId, status: "COMPLETED" },
      }),

      prisma.project.findMany({
        where: { ownerId: userId },
        take: 5,
        orderBy: { updatedAt: "desc" },
        include: { _count: { select: { tasks: true } } },
      }),

      prisma.task.findMany({
        where: {
          ownerId: userId,
          dueDate: { gte: now },
          status: { not: "COMPLETED" },
        },
        take: 5,
        orderBy: { dueDate: "asc" },
        include: { project: { select: { id: true, name: true } } },
      }),
    ]);

    return res.status(200).json({
      success: true,
      dashboard: {
        statistics: {
          totalProjects,
          activeProjects,
          completedProjects,
          totalTasks,
          pendingTasks,
          completedTasks,
        },
        recentProjects,
        upcomingTasks,
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load dashboard",
    });
  }
}
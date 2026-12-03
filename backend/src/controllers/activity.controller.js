import prisma from "../config/prisma.js";

const validTypes = ["PROJECT", "TASK", "WORKSPACE", "PROFILE", "ACCOUNT", "AI", "SYSTEM"];

export async function getActivities(req, res) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));

    const where = { ownerId: req.user.id };

    if (validTypes.includes(req.query.entityType)) {
      where.entityType = req.query.entityType;
    }

    const [activities, total] = await Promise.all([
      prisma.activity.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.activity.count({ where }),
    ]);

    res.json({
      success: true,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
      activities,
    });
  } catch (error) {
    console.error("Activity history error:", error);
    res.status(500).json({ success: false, message: "Unable to fetch activity history" });
  }
}
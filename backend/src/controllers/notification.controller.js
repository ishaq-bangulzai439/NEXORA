import prisma from "../config/prisma.js";

export async function getNotifications(req, res) {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
    const where = { ownerId: req.user.id };

    const [notifications, total, unread] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({ where: { ...where, isRead: false } }),
    ]);

    res.json({
      success: true,
      total,
      unread,
      page,
      pages: Math.ceil(total / limit),
      notifications,
    });
  } catch (error) {
    console.error("Notifications error:", error);
    res.status(500).json({ success: false, message: "Unable to fetch notifications" });
  }
}

export async function markNotificationRead(req, res) {
  try {
    const notification = await prisma.notification.findFirst({
      where: { id: req.params.id, ownerId: req.user.id },
    });

    if (!notification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    const updated = await prisma.notification.update({
      where: { id: notification.id },
      data: { isRead: true, readAt: new Date() },
    });

    res.json({ success: true, message: "Notification marked as read", notification: updated });
  } catch (error) {
    console.error("Mark notification error:", error);
    res.status(500).json({ success: false, message: "Unable to update notification" });
  }
}

export async function markAllNotificationsRead(req, res) {
  try {
    const result = await prisma.notification.updateMany({
      where: { ownerId: req.user.id, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });

    res.json({ success: true, message: "All notifications marked as read", updated: result.count });
  } catch (error) {
    console.error("Mark all notifications error:", error);
    res.status(500).json({ success: false, message: "Unable to update notifications" });
  }
}

export async function deleteNotification(req, res) {
  try {
    const result = await prisma.notification.deleteMany({
      where: { id: req.params.id, ownerId: req.user.id },
    });

    if (!result.count) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    res.json({ success: true, message: "Notification deleted" });
  } catch (error) {
    console.error("Delete notification error:", error);
    res.status(500).json({ success: false, message: "Unable to delete notification" });
  }
}
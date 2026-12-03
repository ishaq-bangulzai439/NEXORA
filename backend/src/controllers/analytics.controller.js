import crypto from "node:crypto";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

export async function trackVisit(req, res) {
  try {
    const path = typeof req.body.path === "string"
      ? req.body.path.slice(0, 500)
      : "/";

    const timezone = typeof req.body.timezone === "string"
      ? req.body.timezone.slice(0, 100)
      : null;

    const referrer = typeof req.body.referrer === "string"
      ? req.body.referrer.slice(0, 500)
      : null;

    const rawCountry =
      req.headers["x-vercel-ip-country"] ||
      req.headers["cf-ipcountry"] ||
      "Unknown";

    const country = String(rawCountry).slice(0, 80);

    let userId = null;
    const authHeader = req.headers.authorization;

    if (authHeader?.startsWith("Bearer ") && process.env.JWT_SECRET) {
      try {
        const decoded = jwt.verify(authHeader.slice(7), process.env.JWT_SECRET);
        const user = await prisma.user.findUnique({
          where: { id: decoded.userId },
          select: { id: true, isActive: true },
        });

        if (user?.isActive) userId = user.id;
      } catch {
        // Invalid optional token: record visit anonymously.
      }
    }

    const visitorId = typeof req.body.visitorId === "string"
      ? req.body.visitorId.slice(0, 200)
      : null;

    const visitorHash = visitorId
      ? crypto.createHash("sha256")
          .update(`${process.env.ANALYTICS_SALT || process.env.JWT_SECRET || "nexora"}:${visitorId}`)
          .digest("hex")
      : null;

    await prisma.visitorEvent.create({
      data: {
        userId,
        visitorHash,
        country,
        path: path.startsWith("/") ? path : "/",
        referrer,
        timezone,
      },
    });

    res.status(201).json({
      success: true,
      message: "Visit recorded",
    });
  } catch (error) {
    console.error("Visitor tracking error:", error);
    res.status(500).json({ success: false, message: "Unable to record visit" });
  }
}

import { Router } from "express";
import prisma from "../config/prisma.js";

const router = Router();

router.get("/:slug", async (req, res) => {
  try {
    const page = await prisma.cMSContent.findFirst({
      where: {
        slug: req.params.slug,
        isPublished: true,
      },
    });

    if (!page) {
      return res.status(404).json({
        success: false,
        message: "Published page not found",
      });
    }

    return res.json({
      success: true,
      page,
    });
  } catch (error) {
    console.error("Public CMS error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch CMS page",
    });
  }
});

export default router;

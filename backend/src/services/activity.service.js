import prisma from "../config/prisma.js";

/** Best-effort activity audit. A logging failure must not fail the user's action. */
export async function logActivity({ ownerId, action, description, entityType = "SYSTEM", entityId = null, metadata = {} }) {
  try {
    await prisma.activity.create({
      data: { ownerId, action, description, entityType, entityId, metadata },
    });
  } catch (error) {
    console.warn("Activity log could not be saved:", error.message);
  }
}

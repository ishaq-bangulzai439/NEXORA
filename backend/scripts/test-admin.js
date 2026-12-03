import "dotenv/config";
import jwt from "jsonwebtoken";
import prisma from "../src/config/prisma.js";

const email = process.env.ADMIN_EMAIL;

async function testAdmin() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET missing");

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, role: true },
  });

  if (!user || user.role !== "ADMIN") {
    throw new Error("Admin account verification failed");
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "5m" }
  );

  for (const endpoint of [
    "/api/admin/overview",
    "/api/admin/cms",
    "/api/admin/analytics",
    "/api/admin/visitors",
  ]) {
    try {
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      console.log(`${endpoint} | HTTP ${response.status} | ${data.success ? "PASS" : "CHECK"} | ${data.message || ""}`);
    } catch (error) {
      console.log(`${endpoint} | FAILED | ${error.message}`);
    }
  }
}

testAdmin()
  .catch(error => {
    console.error("Test failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());

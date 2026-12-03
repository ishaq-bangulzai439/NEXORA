import prisma from "../src/config/prisma.js";

async function promoteAdmin() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!email) throw new Error("Existing account email is required.");

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user) throw new Error("Account not found. Check the registered email.");

  if (user.role === "ADMIN") {
    console.log("This account is already ADMIN.");
    return;
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { role: "ADMIN" },
    select: { name: true, email: true, role: true },
  });

  console.log("SUCCESS: Existing account promoted to ADMIN.");
  console.log(updated);
}

promoteAdmin()
  .catch((error) => {
    console.error("Admin update failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

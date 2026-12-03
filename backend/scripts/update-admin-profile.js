import "dotenv/config";
import prisma from "../src/config/prisma.js";

async function main() {
  const id = "cmx7jxhhs0000zof3ndstlpjp";
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();

  if (!name || !email) throw new Error("ADMIN_NAME or ADMIN_EMAIL missing.");

  const updated = await prisma.user.update({
    where: { id },
    data: { name, email, role: "ADMIN" },
    select: { id: true, name: true, email: true, role: true },
  });

  console.log("SUCCESS: Existing admin account updated.");
  console.log(updated);
}

main()
  .catch((error) => {
    console.error("Update failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

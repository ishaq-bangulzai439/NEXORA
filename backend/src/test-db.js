
import prisma from "./config/prisma.js";

async function testDatabase() {
  try {
    await prisma.$connect();

    const result = await prisma.$queryRaw`SELECT 1 AS connected`;

    console.log("NEXORA DATABASE CONNECTED SUCCESSFULLY!");
    console.log(result);
  } catch (error) {
    console.error("DATABASE CONNECTION FAILED:");
    console.error(error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

testDatabase();

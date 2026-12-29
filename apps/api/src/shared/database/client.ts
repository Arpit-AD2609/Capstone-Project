import { PrismaClient } from "@prisma/client";

// Single connection/pool singleton — per ARCHITECTURE.md §13 / DB-001.
// Every module's repository imports `prisma` from here and nothing else;
// no module opens its own PrismaClient.
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});

export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

import { PrismaClient } from "@prisma/client";

// Prevents exhausting the SQLite connection pool from hot-reloaded
// Server Actions / Route Handlers during `next dev`, by caching a single
// PrismaClient instance on the Node.js global object across reloads.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

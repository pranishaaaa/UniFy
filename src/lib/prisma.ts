import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getRequiredEnv } from "@/lib/env";

const adapter = new PrismaPg({
  connectionString: getRequiredEnv("DATABASE_URL"),
});

function createClient() {
  return new PrismaClient({
    adapter,
    // Every query leaves the hash out unless it asks for it, so no API response
    // can contain it by accident.
    omit: { user: { passwordHash: true } },
  });
}

const globalForPrisma = global as unknown as {
  prisma?: ReturnType<typeof createClient>;
};

const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;

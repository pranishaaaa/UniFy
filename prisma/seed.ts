import { PrismaClient, Prisma } from "../src/app/generated/prisma";

const prisma = new PrismaClient();

const userData: Prisma.UserCreateInput[] = [
  { name: "Alice", email: "alice@prisma.io" },
  { name: "Bob", email: "bob@prisma.io" },
  { name: "Charlie", email: "charlie@prisma.io" },
  { name: "David", email: "david@prisma.io" },
  { name: "Eve", email: "eve@prisma.io" },
];

export async function main() {
  for (const u of userData) {
    await prisma.user.create({ data: u });
  }
}

main();

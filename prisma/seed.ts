import { PrismaClient, Prisma } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const universitiesData: Prisma.UniversityCreateInput[] = [
  { name: "Harvard University", address: "Cambridge, MA, USA" },
  { name: "Stanford University", address: "Stanford, CA, USA" },
  { name: "University of Oxford", address: "Oxford, UK" },
  {
    name: "Massachusetts Institute of Technology",
    address: "Cambridge, MA, USA",
  },
  { name: "University of Cambridge", address: "Cambridge, UK" },
];

export async function main() {
  for (const u of universitiesData) {
    await prisma.university.create({ data: u });
  }
}

main();

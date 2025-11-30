import { CreateUniversityDto } from "@/lib/validators/university.validator";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

const universitiesData: CreateUniversityDto[] = [
  { name: "Harvard University", address: "Cambridge, MA, USA", courses: ["Math", "Physics", "Chemistry"], reviews: [  "Great university!","Excellent education"], photos: [] },
  { name: "Stanford University", address: "Stanford, CA, USA", courses: ["Computer Science", "Mathematics", "Physics"], reviews: ["Very good"], photos: [] },
  { name: "University of Oxford", address: "Oxford, UK", courses: ["English", "History", "Philosophy"], reviews: ["Excellent university"], photos: [] },
  {
    name: "Massachusetts Institute of Technology",
    address: "Cambridge, MA, USA",
    courses: ["Computer Science", "Mathematics", "Physics"], reviews: ["Great university!","Excellent education"], photos: []
  },
  { name: "University of Cambridge", address: "Cambridge, UK", courses: ["English", "History", "Philosophy"], reviews: ["Excellent university"], photos: [] },
  { name: "University of Chicago", address: "Chicago, IL, USA", courses: ["Computer Science", "Mathematics", "Physics"], reviews: ["Very good"], photos: [] }
];

export async function main() {
  for (const u of universitiesData) {
    await prisma.university.create({ data: u });
  }
}

main();

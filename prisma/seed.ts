import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Role } from "../src/generated/prisma/enums";
import "dotenv/config";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({
  adapter,
});

type SeedUniversity = {
  name: string;
  location: string;
  description: string;
  photos: string[];
};

const universitiesData: SeedUniversity[] = [
  {
    name: "Stanford University",
    location: "Stanford, USA",
    description:
      "A leading research university known for its entrepreneurial spirit and academic excellence.",
    photos: ["https://images.unsplash.com/photo-1562774053-701939374585"],
  },
  {
    name: "Harvard University",
    location: "Cambridge, USA",
    description:
      "America's oldest institution of higher learning and a global leader in education.",
    photos: ["https://images.unsplash.com/photo-1567521464027-f127ff144326"],
  },
  {
    name: "MIT",
    location: "Cambridge, USA",
    description:
      "Pioneering advancements in science, technology, engineering, and mathematics.",
    photos: ["https://images.unsplash.com/photo-1498243691581-b145c3f54a5a"],
  },
  {
    name: "University of Oxford",
    location: "Oxford, UK",
    description:
      "The oldest university in the English-speaking world with a rich history.",
    photos: ["https://images.unsplash.com/photo-1531804055935-76f44d7c3621"],
  },
  {
    name: "ETH Zurich",
    location: "Zurich, Switzerland",
    description:
      "A world-leading university for science and technology in the heart of Europe.",
    photos: ["https://images.unsplash.com/photo-1523050854058-8df90110c9f1"],
  },
  {
    name: "University of Tokyo",
    location: "Tokyo, Japan",
    description:
      "A prestigious university pioneering the advance of Japanese education.",
    photos: ["https://images.unsplash.com/photo-1554797589-7241bb691973"],
  },
];

export async function main() {
  console.log("Starting database seed...");

  try {
    for (const [index, u] of universitiesData.entries()) {
      const seedUser = await prisma.user.create({
        data: {
          username: `seed_university_${index + 1}`,
          email: `seed_university_${index + 1}@unify.dev`,
          passwordHash: "seed-password-hash",
          role: Role.University,
        },
      });

      const university = await prisma.university.create({
        data: {
          userId: seedUser.id,
          name: u.name,
          description: u.description,
          location: u.location,
          photos: u.photos,
          isApproved: true,
        },
      });
      console.log(`Created university: ${university.name}`);
    }
    console.log("Database seeded successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

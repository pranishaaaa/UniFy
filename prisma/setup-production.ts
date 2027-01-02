import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";
import { readFile } from "node:fs/promises";
import * as path from "node:path";
import { Client } from "pg";
import { PrismaClient } from "../src/generated/prisma/client";
import type {
  CourseCreateManyInput,
  UniversityCreateManyInput,
} from "../src/generated/prisma/models";
import { getOptionalEnv, getRequiredEnv } from "../src/lib/env";
import { PASSWORD_HASH_COST } from "../src/lib/password";

/**
 * Prepares a live database after `prisma migrate deploy`. It only adds what is
 * missing, never deletes or changes existing content, and can be run again.
 *
 * - The real universities and programmes, owned by accounts nobody can log in to.
 *   No demo students and no shared passwords, unlike `npm run prisma:seed`.
 * - ADMIN_EMAIL + ADMIN_PASSWORD: the first admin, since admins cannot sign up.
 * - RECOMMENDER_DB_PASSWORD: the AI service's read-only database login.
 */

// Not a bcrypt hash, so no password can ever match it.
const LOCKED_PASSWORD = "!";
const CHUNK_SIZE = 2000;
const MIN_PASSWORD_LENGTH = 16;

type CatalogAccount = {
  id: string;
  username: string;
  email: string;
  role: string;
};

const databaseUrl = getRequiredEnv("DATABASE_URL");
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

async function readData<T>(name: string): Promise<T[]> {
  const file = path.join(process.cwd(), "prisma", "data", name);
  return JSON.parse(await readFile(file, "utf8")) as T[];
}

async function addMissing<T extends { id?: string }>(
  label: string,
  rows: T[],
  existing: { id: string }[],
  createMany: (data: T[]) => Promise<{ count: number }>,
) {
  // Every deploy runs this, so it must be quick when there is nothing to add.
  const known = new Set(existing.map((row) => row.id));
  const missing = rows.filter((row) => !row.id || !known.has(row.id));
  let added = 0;
  for (let start = 0; start < missing.length; start += CHUNK_SIZE) {
    added += (await createMany(missing.slice(start, start + CHUNK_SIZE))).count;
  }
  console.log(`${label}: added ${added}, already there ${rows.length - added}`);
}

async function importCatalog() {
  const accounts = (await readData<CatalogAccount>("users.json"))
    .filter((user) => user.role === "University")
    .map(({ id, username, email }) => ({
      id,
      username,
      email,
      role: "University" as const,
      passwordHash: LOCKED_PASSWORD,
      isDemo: true,
    }));

  const id = { select: { id: true } } as const;
  await addMissing(
    "University accounts",
    accounts,
    await prisma.user.findMany(id),
    (data) => prisma.user.createMany({ data, skipDuplicates: true }),
  );
  await addMissing(
    "Universities",
    await readData<UniversityCreateManyInput>("universities.json"),
    await prisma.university.findMany(id),
    (data) => prisma.university.createMany({ data, skipDuplicates: true }),
  );
  await addMissing(
    "Programmes",
    await readData<CourseCreateManyInput>("courses.json"),
    await prisma.course.findMany(id),
    (data) => prisma.course.createMany({ data, skipDuplicates: true }),
  );
}

function requireStrong(name: string, value: string) {
  if (value.length < MIN_PASSWORD_LENGTH) {
    throw new Error(`${name} needs at least ${MIN_PASSWORD_LENGTH} characters`);
  }
}

async function createAdmin() {
  const email = getOptionalEnv("ADMIN_EMAIL");
  const password = getOptionalEnv("ADMIN_PASSWORD");
  if (!email || !password) {
    console.log("Admin: skipped (set ADMIN_EMAIL and ADMIN_PASSWORD)");
    return;
  }
  requireStrong("ADMIN_PASSWORD", password);
  // The login form accepts no more than this.
  if (password.length > 32) {
    throw new Error("ADMIN_PASSWORD can have at most 32 characters");
  }

  const existing = await prisma.user.findFirst({
    where: { OR: [{ email }, { username: "admin" }] },
  });
  if (existing) {
    console.log("Admin: an account with this email or username already exists");
    return;
  }

  await prisma.user.create({
    data: {
      username: "admin",
      email,
      role: "Admin",
      passwordHash: await bcrypt.hash(password, PASSWORD_HASH_COST),
    },
  });
  console.log("Admin: created");
}

async function createRecommenderLogin() {
  const password = getOptionalEnv("RECOMMENDER_DB_PASSWORD");
  if (!password) {
    console.log("AI database login: skipped (set RECOMMENDER_DB_PASSWORD)");
    return;
  }
  requireStrong("RECOMMENDER_DB_PASSWORD", password);

  const script = await readFile(
    path.join(process.cwd(), "prisma", "sql", "recommender-readonly-role.sql"),
    "utf8",
  );
  const client = new Client({ connectionString: databaseUrl });
  await client.connect();
  try {
    await client.query(script);
    await client.query(
      `ALTER ROLE unify_recommender PASSWORD ${client.escapeLiteral(password)}`,
    );
  } finally {
    await client.end();
  }
  console.log("AI database login: unify_recommender is ready");
}

async function main() {
  try {
    await importCatalog();
    await createAdmin();
    await createRecommenderLogin();
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("Setup failed:", error);
  process.exit(1);
});

-- CreateEnum
CREATE TYPE "SearchMode" AS ENUM ('Keyword', 'Semantic');

-- AlterTable
ALTER TABLE "Users" ADD COLUMN     "isDemo" BOOLEAN NOT NULL DEFAULT false;

-- Mark the accounts that came from the seed data so far. Only the exact usernames
-- and addresses it used match, on a domain reserved for examples. The old data
-- generator called the admin "admin_seed".
UPDATE "Users"
SET "isDemo" = true
WHERE ("email" = "username" || '@unify.example'
    AND "username" ~ '^(student_[0-9]+|university_[0-9]+|admin)$')
  OR ("username" = 'admin_seed' AND "email" = 'admin@unify.example');

-- AlterTable: official sources do not always publish credits or length
ALTER TABLE "Courses" ADD COLUMN     "field" TEXT,
ALTER COLUMN "totalCredits" DROP NOT NULL,
ALTER COLUMN "durationMonths" DROP NOT NULL;

-- CreateTable
CREATE TABLE "SearchHistory" (
    "id" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "query" TEXT,
    "mode" "SearchMode" NOT NULL,
    "country" TEXT,
    "degreeType" "DegreeType",
    "field" TEXT,
    "resultCount" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SearchHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SearchHistory_studentId_createdAt_idx" ON "SearchHistory"("studentId", "createdAt");

-- CreateIndex
CREATE INDEX "Courses_universityId_idx" ON "Courses"("universityId");

-- CreateIndex
CREATE INDEX "Courses_field_idx" ON "Courses"("field");

-- AddForeignKey
ALTER TABLE "SearchHistory" ADD CONSTRAINT "SearchHistory_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateEnum
CREATE TYPE "ApplicationApplyType" AS ENUM ('Normal', 'Quick');

-- AlterTable
ALTER TABLE "Applications"
ADD COLUMN "applyType" "ApplicationApplyType" NOT NULL DEFAULT 'Normal',
ADD COLUMN "applicantFullName" TEXT,
ADD COLUMN "applicantEmail" TEXT,
ADD COLUMN "applicantPhone" TEXT,
ADD COLUMN "applicantDateOfBirth" TIMESTAMP(3),
ADD COLUMN "applicantNationality" TEXT,
ADD COLUMN "applicantCurrentEducation" TEXT,
ADD COLUMN "applicantGpa" TEXT,
ADD COLUMN "applicantStatement" TEXT,
ADD COLUMN "applicantDocuments" TEXT[] DEFAULT ARRAY[]::TEXT[];

ALTER TABLE "Applications"
ALTER COLUMN "studentId" DROP NOT NULL;

-- DropForeignKey
ALTER TABLE "Applications" DROP CONSTRAINT "Applications_studentId_fkey";

-- AddForeignKey
ALTER TABLE "Applications"
ADD CONSTRAINT "Applications_studentId_fkey"
FOREIGN KEY ("studentId") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

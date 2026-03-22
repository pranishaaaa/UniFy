/*
  Warnings:

  - The primary key for the `Applications` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `universityId` on the `Applications` table. All the data in the column will be lost.
  - The primary key for the `ChatMessages` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Chats` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Courses` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `tuitionMin` on the `Courses` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `tuitionMax` on the `Courses` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - The primary key for the `Favorites` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Modules` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Notifications` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Reviews` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `rating` on the `Reviews` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `SmallInt`.
  - The primary key for the `Scholarships` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `amount` on the `Scholarships` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - The primary key for the `StudentPreferences` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `budgetMin` on the `StudentPreferences` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - You are about to alter the column `budgetMax` on the `StudentPreferences` table. The data in that column could be lost. The data in that column will be cast from `Integer` to `Decimal(10,2)`.
  - The primary key for the `StudentProfiles` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Universities` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - The primary key for the `Users` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - A unique constraint covering the columns `[studentId,courseId]` on the table `Applications` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `courseId` to the `Applications` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `id` on the `Applications` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `studentId` on the `Applications` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `ChatMessages` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `chatId` on the `ChatMessages` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `senderId` on the `ChatMessages` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Chats` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `studentId` on the `Chats` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `universityId` on the `Chats` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Courses` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `universityId` on the `Courses` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Favorites` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `studentId` on the `Favorites` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `universityId` on the `Favorites` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Modules` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `courseId` on the `Modules` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Notifications` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `Notifications` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Reviews` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `studentId` on the `Reviews` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `universityId` on the `Reviews` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Scholarships` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `courseId` on the `Scholarships` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `StudentPreferences` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `studentId` on the `StudentPreferences` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `StudentProfiles` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `StudentProfiles` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Universities` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `userId` on the `Universities` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Changed the type of `id` on the `Users` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "Applications" DROP CONSTRAINT "Applications_studentId_fkey";

-- DropForeignKey
ALTER TABLE "Applications" DROP CONSTRAINT "Applications_universityId_fkey";

-- DropForeignKey
ALTER TABLE "ChatMessages" DROP CONSTRAINT "ChatMessages_chatId_fkey";

-- DropForeignKey
ALTER TABLE "ChatMessages" DROP CONSTRAINT "ChatMessages_senderId_fkey";

-- DropForeignKey
ALTER TABLE "Chats" DROP CONSTRAINT "Chats_studentId_fkey";

-- DropForeignKey
ALTER TABLE "Chats" DROP CONSTRAINT "Chats_universityId_fkey";

-- DropForeignKey
ALTER TABLE "Courses" DROP CONSTRAINT "Courses_universityId_fkey";

-- DropForeignKey
ALTER TABLE "Favorites" DROP CONSTRAINT "Favorites_studentId_fkey";

-- DropForeignKey
ALTER TABLE "Favorites" DROP CONSTRAINT "Favorites_universityId_fkey";

-- DropForeignKey
ALTER TABLE "Modules" DROP CONSTRAINT "Modules_courseId_fkey";

-- DropForeignKey
ALTER TABLE "Notifications" DROP CONSTRAINT "Notifications_userId_fkey";

-- DropForeignKey
ALTER TABLE "Reviews" DROP CONSTRAINT "Reviews_studentId_fkey";

-- DropForeignKey
ALTER TABLE "Reviews" DROP CONSTRAINT "Reviews_universityId_fkey";

-- DropForeignKey
ALTER TABLE "Scholarships" DROP CONSTRAINT "Scholarships_courseId_fkey";

-- DropForeignKey
ALTER TABLE "StudentPreferences" DROP CONSTRAINT "StudentPreferences_studentId_fkey";

-- DropForeignKey
ALTER TABLE "StudentProfiles" DROP CONSTRAINT "StudentProfiles_userId_fkey";

-- DropForeignKey
ALTER TABLE "Universities" DROP CONSTRAINT "Universities_userId_fkey";

-- DropIndex
DROP INDEX "Applications_studentId_universityId_key";

-- AlterTable
ALTER TABLE "Applications" DROP CONSTRAINT "Applications_pkey",
DROP COLUMN "universityId",
ADD COLUMN     "courseId" UUID NOT NULL,
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "studentId",
ADD COLUMN     "studentId" UUID NOT NULL,
ADD CONSTRAINT "Applications_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "ChatMessages" DROP CONSTRAINT "ChatMessages_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "chatId",
ADD COLUMN     "chatId" UUID NOT NULL,
DROP COLUMN "senderId",
ADD COLUMN     "senderId" UUID NOT NULL,
ADD CONSTRAINT "ChatMessages_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Chats" DROP CONSTRAINT "Chats_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "studentId",
ADD COLUMN     "studentId" UUID NOT NULL,
DROP COLUMN "universityId",
ADD COLUMN     "universityId" UUID NOT NULL,
ADD CONSTRAINT "Chats_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Courses" DROP CONSTRAINT "Courses_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "universityId",
ADD COLUMN     "universityId" UUID NOT NULL,
ALTER COLUMN "tuitionMin" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "tuitionMax" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "currency" SET DEFAULT 'USD',
ADD CONSTRAINT "Courses_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Favorites" DROP CONSTRAINT "Favorites_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "studentId",
ADD COLUMN     "studentId" UUID NOT NULL,
DROP COLUMN "universityId",
ADD COLUMN     "universityId" UUID NOT NULL,
ADD CONSTRAINT "Favorites_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Modules" DROP CONSTRAINT "Modules_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "courseId",
ADD COLUMN     "courseId" UUID NOT NULL,
ADD CONSTRAINT "Modules_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Notifications" DROP CONSTRAINT "Notifications_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" UUID NOT NULL,
ADD CONSTRAINT "Notifications_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Reviews" DROP CONSTRAINT "Reviews_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "studentId",
ADD COLUMN     "studentId" UUID NOT NULL,
DROP COLUMN "universityId",
ADD COLUMN     "universityId" UUID NOT NULL,
ALTER COLUMN "rating" SET DATA TYPE SMALLINT,
ADD CONSTRAINT "Reviews_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Scholarships" DROP CONSTRAINT "Scholarships_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "courseId",
ADD COLUMN     "courseId" UUID NOT NULL,
ALTER COLUMN "amount" SET DATA TYPE DECIMAL(10,2),
ADD CONSTRAINT "Scholarships_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "StudentPreferences" DROP CONSTRAINT "StudentPreferences_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "studentId",
ADD COLUMN     "studentId" UUID NOT NULL,
ALTER COLUMN "budgetMin" SET DATA TYPE DECIMAL(10,2),
ALTER COLUMN "budgetMax" SET DATA TYPE DECIMAL(10,2),
ADD CONSTRAINT "StudentPreferences_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "StudentProfiles" DROP CONSTRAINT "StudentProfiles_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" UUID NOT NULL,
ADD CONSTRAINT "StudentProfiles_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Universities" DROP CONSTRAINT "Universities_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
DROP COLUMN "userId",
ADD COLUMN     "userId" UUID NOT NULL,
ADD CONSTRAINT "Universities_pkey" PRIMARY KEY ("id");

-- AlterTable
ALTER TABLE "Users" DROP CONSTRAINT "Users_pkey",
DROP COLUMN "id",
ADD COLUMN     "id" UUID NOT NULL,
ADD CONSTRAINT "Users_pkey" PRIMARY KEY ("id");

-- CreateIndex
CREATE INDEX "Applications_studentId_idx" ON "Applications"("studentId");

-- CreateIndex
CREATE INDEX "Applications_courseId_idx" ON "Applications"("courseId");

-- CreateIndex
CREATE UNIQUE INDEX "Applications_studentId_courseId_key" ON "Applications"("studentId", "courseId");

-- CreateIndex
CREATE INDEX "Chats_studentId_idx" ON "Chats"("studentId");

-- CreateIndex
CREATE INDEX "Chats_universityId_idx" ON "Chats"("universityId");

-- CreateIndex
CREATE UNIQUE INDEX "Chats_studentId_universityId_key" ON "Chats"("studentId", "universityId");

-- CreateIndex
CREATE INDEX "Favorites_studentId_idx" ON "Favorites"("studentId");

-- CreateIndex
CREATE INDEX "Favorites_universityId_idx" ON "Favorites"("universityId");

-- CreateIndex
CREATE UNIQUE INDEX "Favorites_studentId_universityId_key" ON "Favorites"("studentId", "universityId");

-- CreateIndex
CREATE INDEX "Reviews_studentId_idx" ON "Reviews"("studentId");

-- CreateIndex
CREATE INDEX "Reviews_universityId_idx" ON "Reviews"("universityId");

-- CreateIndex
CREATE UNIQUE INDEX "Reviews_studentId_universityId_key" ON "Reviews"("studentId", "universityId");

-- CreateIndex
CREATE UNIQUE INDEX "StudentProfiles_userId_key" ON "StudentProfiles"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Universities_userId_key" ON "Universities"("userId");

-- AddForeignKey
ALTER TABLE "StudentProfiles" ADD CONSTRAINT "StudentProfiles_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentPreferences" ADD CONSTRAINT "StudentPreferences_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Universities" ADD CONSTRAINT "Universities_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Courses" ADD CONSTRAINT "Courses_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "Universities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Modules" ADD CONSTRAINT "Modules_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Scholarships" ADD CONSTRAINT "Scholarships_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Applications" ADD CONSTRAINT "Applications_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Applications" ADD CONSTRAINT "Applications_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reviews" ADD CONSTRAINT "Reviews_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reviews" ADD CONSTRAINT "Reviews_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "Universities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favorites" ADD CONSTRAINT "Favorites_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Favorites" ADD CONSTRAINT "Favorites_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "Universities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chats" ADD CONSTRAINT "Chats_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Chats" ADD CONSTRAINT "Chats_universityId_fkey" FOREIGN KEY ("universityId") REFERENCES "Universities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatMessages" ADD CONSTRAINT "ChatMessages_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "Chats"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChatMessages" ADD CONSTRAINT "ChatMessages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notifications" ADD CONSTRAINT "Notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

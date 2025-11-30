-- AlterTable
ALTER TABLE "Universities" ADD COLUMN     "courses" TEXT[],
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "photos" TEXT[],
ADD COLUMN     "reviews" TEXT[],
ADD COLUMN     "updatedAt" TIMESTAMP(3);

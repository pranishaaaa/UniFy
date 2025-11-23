-- CreateTable
CREATE TABLE "Universities" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,

    CONSTRAINT "Universities_pkey" PRIMARY KEY ("id")
);

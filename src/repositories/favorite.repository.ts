import { Favorite } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import { CreateFavoriteDto } from "@/lib/validators/favorite.validator";

type CreateFavoriteInput = CreateFavoriteDto & {
  studentId: string;
};

async function getAll(): Promise<Favorite[]> {
  return prisma.favorite.findMany({
    orderBy: { createdAt: "desc" },
  });
}

async function getByStudentId(studentId: string): Promise<Favorite[]> {
  return prisma.favorite.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
  });
}

async function getById(id: string): Promise<Favorite | null> {
  return prisma.favorite.findUnique({
    where: { id },
  });
}

async function getByStudentAndUniversity(
  studentId: string,
  universityId: string,
): Promise<Favorite | null> {
  return prisma.favorite.findUnique({
    where: {
      studentId_universityId: {
        studentId,
        universityId,
      },
    },
  });
}

async function create(data: CreateFavoriteInput): Promise<Favorite> {
  return prisma.favorite.create({
    data: {
      studentId: data.studentId,
      universityId: data.universityId,
      note: data.note ?? null,
    },
  });
}

async function remove(id: string): Promise<Favorite> {
  return prisma.favorite.delete({
    where: { id },
  });
}

export const FavoriteRepository = {
  getAll,
  getByStudentId,
  getById,
  getByStudentAndUniversity,
  create,
  remove,
};

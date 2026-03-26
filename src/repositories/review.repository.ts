import { Review } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateReviewDto,
  UpdateReviewDto,
} from "@/lib/validators/review.validator";

type CreateReviewInput = CreateReviewDto & {
  studentId: string;
};

async function getAll(): Promise<Review[]> {
  return prisma.review.findMany({
    orderBy: { createdAt: "desc" },
  });
}

async function getByStudentId(studentId: string): Promise<Review[]> {
  return prisma.review.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
  });
}

async function getByUniversityId(universityId: string): Promise<Review[]> {
  return prisma.review.findMany({
    where: { universityId },
    orderBy: { createdAt: "desc" },
  });
}

async function getById(id: string): Promise<Review | null> {
  return prisma.review.findUnique({
    where: { id },
  });
}

async function getByStudentAndUniversity(
  studentId: string,
  universityId: string,
): Promise<Review | null> {
  return prisma.review.findUnique({
    where: {
      studentId_universityId: {
        studentId,
        universityId,
      },
    },
  });
}

async function create(data: CreateReviewInput): Promise<Review> {
  return prisma.review.create({
    data: {
      studentId: data.studentId,
      universityId: data.universityId,
      rating: data.rating,
      comment: data.comment ?? null,
    },
  });
}

async function update(id: string, data: UpdateReviewDto): Promise<Review> {
  return prisma.review.update({
    where: { id },
    data: {
      ...(data.rating !== undefined ? { rating: data.rating } : {}),
      ...(data.comment !== undefined ? { comment: data.comment } : {}),
    },
  });
}

async function remove(id: string): Promise<Review> {
  return prisma.review.delete({
    where: { id },
  });
}

export const ReviewRepository = {
  getAll,
  getByStudentId,
  getByUniversityId,
  getById,
  getByStudentAndUniversity,
  create,
  update,
  remove,
};

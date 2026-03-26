import { Course, Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateCourseDto,
  UpdateCourseDto,
} from "@/lib/validators/course.validator";

type CourseWithUniversityOwner = Prisma.CourseGetPayload<{
  include: {
    university: {
      select: {
        userId: true;
      };
    };
  };
}>;

async function get(): Promise<Course[]> {
  const courses = await prisma.course.findMany({
    where: { deletedAt: null },
  });
  return courses;
}

async function getByUniversityId(universityId: string): Promise<Course[]> {
  const courses = await prisma.course.findMany({
    where: { universityId, deletedAt: null },
  });
  return courses;
}

async function getById(id: string): Promise<Course | null> {
  const course = await prisma.course.findFirst({
    where: { id, deletedAt: null },
  });
  return course;
}

async function getByIdWithUniversityOwner(
  id: string,
): Promise<CourseWithUniversityOwner | null> {
  const course = await prisma.course.findFirst({
    where: { id, deletedAt: null },
    include: {
      university: {
        select: {
          userId: true,
        },
      },
    },
  });
  return course;
}

async function create(data: CreateCourseDto): Promise<Course> {
  const course = await prisma.course.create({
    data,
  });
  return course;
}

async function update(id: string, data: UpdateCourseDto): Promise<Course> {
  const course = await prisma.course.update({
    where: { id },
    data,
  });
  return course;
}

async function remove(id: string): Promise<Course> {
  const course = await prisma.course.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
  });
  return course;
}

export const CourseRepository = {
  get,
  getByUniversityId,
  getById,
  getByIdWithUniversityOwner,
  create,
  update,
  remove,
};

import { Course } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateCourseDto,
  UpdateCourseDto,
} from "@/lib/validators/course.validator";

async function get(): Promise<Course[]> {
  const courses = await prisma.course.findMany();
  return courses;
}

async function getByUniversityId(universityId: string): Promise<Course[]> {
  const courses = await prisma.course.findMany({
    where: { universityId },
  });
  return courses;
}

async function getById(id: string): Promise<Course | null> {
  const course = await prisma.course.findUnique({
    where: { id },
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
  const course = await prisma.course.delete({
    where: { id },
  });
  return course;
}

export const CourseRepository = {
  get,
  getByUniversityId,
  getById,
  create,
  update,
  remove,
};

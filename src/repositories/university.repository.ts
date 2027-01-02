import { Prisma, University } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateUniversityDto,
  UpdateUniversityDto,
} from "@/lib/validators/university.validator";

type CreateUniversityInput = CreateUniversityDto & {
  userId: string;
};

export type UniversityWithCoursesCount = University & { coursesCount: number };

/** Counts the courses in the same query, so pages never load them to count. */
async function findWithCoursesCount(
  where?: Prisma.UniversityWhereInput,
): Promise<UniversityWithCoursesCount[]> {
  const universities = await prisma.university.findMany({
    where,
    include: { _count: { select: { courses: { where: { deletedAt: null } } } } },
    orderBy: [{ name: "asc" }, { id: "asc" }],
  });
  return universities.map(({ _count, ...university }) => ({
    ...university,
    coursesCount: _count.courses,
  }));
}

async function get(): Promise<UniversityWithCoursesCount[]> {
  return findWithCoursesCount();
}

/** Approved universities that still exist, in no particular order. */
async function getListedByIds(
  ids: string[],
): Promise<UniversityWithCoursesCount[]> {
  return findWithCoursesCount({
    id: { in: ids },
    isApproved: true,
    deletedAt: null,
  });
}

async function getById(id: string): Promise<University | null> {
  const university = await prisma.university.findUnique({
    where: { id: id },
  });
  return university;
}

async function create(data: CreateUniversityInput): Promise<University> {
  const university = await prisma.university.create({
    data: {
      ...data,
      isApproved: data.isApproved ?? false,
      photos: data.photos ?? [],
    },
  });
  return university;
}

async function update(
  id: string,
  data: UpdateUniversityDto,
): Promise<University> {
  const university = await prisma.university.update({
    where: { id },
    data,
  });
  return university;
}

async function remove(id: string): Promise<University> {
  const university = await prisma.university.delete({
    where: { id },
  });
  return university;
}

export const UniversityRepository = {
  get,
  getListedByIds,
  getById,
  create,
  update,
  remove,
};

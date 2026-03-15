import { University } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateUniversityDto,
  UpdateUniversityDto,
} from "@/lib/validators/university.validator";

type CreateUniversityInput = CreateUniversityDto & {
  userId: string;
};

async function get(): Promise<University[]> {
  const universities = await prisma.university.findMany();
  return universities;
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
  getById,
  create,
  update,
  remove,
};

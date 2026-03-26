import { Module, Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateModuleDto,
  UpdateModuleDto,
} from "@/lib/validators/module.validator";

type ModuleWithUniversityOwner = Prisma.ModuleGetPayload<{
  include: {
    course: {
      select: {
        university: {
          select: {
            userId: true;
          };
        };
      };
    };
  };
}>;

async function get(): Promise<Module[]> {
  const modules = await prisma.module.findMany();
  return modules;
}

async function getById(id: string): Promise<Module | null> {
  const moduleRecord = await prisma.module.findUnique({
    where: { id },
  });
  return moduleRecord;
}

async function getByCourseId(courseId: string): Promise<Module[]> {
  const modules = await prisma.module.findMany({
    where: { courseId },
  });
  return modules;
}

async function getByIdWithUniversityOwner(
  id: string,
): Promise<ModuleWithUniversityOwner | null> {
  const moduleRecord = await prisma.module.findUnique({
    where: { id },
    include: {
      course: {
        select: {
          university: {
            select: {
              userId: true,
            },
          },
        },
      },
    },
  });
  return moduleRecord;
}

async function create(data: CreateModuleDto): Promise<Module> {
  const moduleRecord = await prisma.module.create({
    data,
  });
  return moduleRecord;
}

async function update(id: string, data: UpdateModuleDto): Promise<Module> {
  const moduleRecord = await prisma.module.update({
    where: { id },
    data,
  });
  return moduleRecord;
}

async function remove(id: string): Promise<Module> {
  const moduleRecord = await prisma.module.delete({
    where: { id },
  });
  return moduleRecord;
}

export const ModuleRepository = {
  get,
  getById,
  getByIdWithUniversityOwner,
  getByCourseId,
  create,
  update,
  remove,
};

import { Application } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateApplicationDto,
  UpdateApplicationDto,
} from "@/lib/validators/application.validator";

async function get(): Promise<Application[]> {
  const applications = await prisma.application.findMany();
  return applications;
}

async function getByUniversityId(universityId: string): Promise<Application[]> {
  const applications = await prisma.application.findMany({
    where: { universityId },
  });
  return applications;
}

async function getById(id: string): Promise<Application | null> {
  const application = await prisma.application.findUnique({
    where: { id },
  });
  return application;
}

async function create(data: CreateApplicationDto): Promise<Application> {
  const application = await prisma.application.create({
    data,
  });
  return application;
}

async function update(
  id: string,
  data: UpdateApplicationDto,
): Promise<Application> {
  const application = await prisma.application.update({
    where: { id },
    data,
  });
  return application;
}

async function remove(id: string): Promise<Application> {
  const application = await prisma.application.delete({
    where: { id },
  });
  return application;
}

export const ApplicationRepository = {
  get,
  getByUniversityId,
  getById,
  create,
  update,
  remove,
};

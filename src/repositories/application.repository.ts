import { Application, Prisma } from "@/generated/prisma/client";
import prisma from "@/lib/prisma";
import {
  CreateApplicationDto,
  UpdateApplicationDto,
} from "@/lib/validators/application.validator";

type CreateApplicationInput = CreateApplicationDto;

async function get(): Promise<Application[]> {
  const applications = await prisma.application.findMany();
  return applications;
}

type ApplicationWithUniversityOwner = Prisma.ApplicationGetPayload<{
  include: {
    course: {
      select: {
        title: true;
        degreeType: true;
        university: {
          select: {
            userId: true;
            id: true;
            name: true;
          };
        };
      };
    };
  };
}>;

async function getAllActive(): Promise<Application[]> {
  const applications = await prisma.application.findMany({
    where: { deletedAt: null },
  });
  return applications;
}

async function getByStudentId(studentId: string) {
  const applications = await prisma.application.findMany({
    where: { studentId, deletedAt: null },
    include: {
      course: {
        select: {
          title: true,
          degreeType: true,
          university: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return applications;
}

async function getByUniversityUserId(universityUserId: string) {
  const applications = await prisma.application.findMany({
    where: {
      deletedAt: null,
      course: {
        university: {
          userId: universityUserId,
        },
      },
    },
    include: {
      course: {
        select: {
          title: true,
          degreeType: true,
          university: { select: { id: true, name: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return applications;
}

async function getByCourseId(courseId: string): Promise<Application[]> {
  const applications = await prisma.application.findMany({
    where: { courseId, deletedAt: null },
  });
  return applications;
}

async function getById(id: string) {
  const application = await prisma.application.findFirst({
    where: { id, deletedAt: null },
    include: {
      course: {
        select: {
          title: true,
          degreeType: true,
          university: { select: { id: true, name: true } },
        },
      },
    },
  });
  return application;
}

async function getByIdWithUniversityOwner(
  id: string,
): Promise<ApplicationWithUniversityOwner | null> {
  const application = await prisma.application.findFirst({
    where: { id, deletedAt: null },
    include: {
      course: {
        select: {
          title: true,
          degreeType: true,
          university: {
            select: {
              userId: true,
              id: true,
              name: true,
            },
          },
        },
      },
    },
  });
  return application;
}

async function getByStudentAndCourse(
  studentId: string,
  courseId: string,
): Promise<Application | null> {
  const application = await prisma.application.findFirst({
    where: {
      studentId,
      courseId,
      deletedAt: null,
    },
  });
  return application;
}

async function create(data: CreateApplicationInput): Promise<Application> {
  try {
    const application = await prisma.application.create({
      data: {
        ...data,
        applyType: data.applyType ?? "Normal",
        applicantDocuments: data.applicantDocuments ?? [],
        status: data.status ?? "Pending",
      },
    });
    return application;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new Error("Application already exists for this course");
    }
    throw error;
  }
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
  const application = await prisma.application.update({
    where: { id },
    data: {
      deletedAt: new Date(),
    },
  });
  return application;
}

export const ApplicationRepository = {
  get,
  getAllActive,
  getByStudentId,
  getByUniversityUserId,
  getByCourseId,
  getById,
  getByIdWithUniversityOwner,
  getByStudentAndCourse,
  create,
  update,
  remove,
};

import { COURSE_FIELDS } from "@/lib/course-fields";
import { z } from "zod";

export const readCourseSchema = z.object({
  id: z.uuid(),
  universityId: z.uuid(),
  title: z.string().min(1, "Title is required"),
  field: z.string().nullable(),
  totalCredits: z
    .number()
    .int()
    .positive("Total credits must be a positive integer")
    .nullable(),
  code: z.string().min(1, "Code is required"),
  degreeType: z.enum(["Bachelor", "Master", "PhD"]),
  durationMonths: z
    .number()
    .int()
    .positive("Duration must be a positive integer")
    .nullable(),
  tuitionMin: z
    .number()
    .nonnegative("Tuition min must be a positive integer")
    .nullable()
    .optional(),
  tuitionMax: z
    .number()
    .nonnegative("Tuition max must be a positive integer")
    .nullable()
    .optional(),
  currency: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string().nullable().optional(),
  deletedAt: z.string().nullable().optional(),
});

export const createCourseSchema = z.object({
  universityId: z.uuid(),
  title: z.string().min(1, "Title is required"),
  field: z.enum(COURSE_FIELDS).nullable().optional(),
  totalCredits: z
    .number()
    .int()
    .positive("Total credits must be a positive integer")
    .nullable()
    .optional(),
  code: z.string().min(1, "Code is required"),
  degreeType: z.enum(["Bachelor", "Master", "PhD"]),
  durationMonths: z
    .number()
    .int()
    .positive("Duration must be a positive integer")
    .nullable()
    .optional(),
  tuitionMin: z
    .number()
    .nonnegative("Tuition min must be a positive integer")
    .nullable()
    .optional(),
  tuitionMax: z
    .number()
    .nonnegative("Tuition max must be a positive integer")
    .nullable()
    .optional(),
  currency: z.string().nullable().optional(),
});

export const updateCourseSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  field: z.enum(COURSE_FIELDS).nullable().optional(),
  totalCredits: z
    .number()
    .int()
    .positive("Total credits must be a positive integer")
    .nullable()
    .optional(),
  code: z.string().min(1, "Code is required").optional(),
  degreeType: z.enum(["Bachelor", "Master", "PhD"]).optional(),
  durationMonths: z
    .number()
    .int()
    .positive("Duration must be a positive integer")
    .nullable()
    .optional(),
  tuitionMin: z
    .number()
    .nonnegative("Tuition min must be a positive integer")
    .nullable()
    .optional(),
  tuitionMax: z
    .number()
    .nonnegative("Tuition max must be a positive integer")
    .nullable()
    .optional(),
  currency: z.string().nullable().optional(),
});

export const deleteCourseSchema = z.object({
  id: z.uuid(),
});

export type ReadCourseDto = z.infer<typeof readCourseSchema>;
export type CreateCourseDto = z.infer<typeof createCourseSchema>;
export type UpdateCourseDto = z.infer<typeof updateCourseSchema>;
export type DeleteCourseDto = z.infer<typeof deleteCourseSchema>;

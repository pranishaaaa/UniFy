import { z } from "zod";

export const readCourseSchema = z.object({
  id: z.uuid(),
  universityId: z.uuid(),
  title: z.string().min(1, "Title is required"),
  totalCredits: z
    .number()
    .int()
    .positive("Total credits must be a positive integer"),
  code: z.string().min(1, "Code is required"),
  degreeType: z.enum(["Bachelor", "Master", "PhD"]),
  durationMonths: z
    .number()
    .int()
    .positive("Duration must be a positive integer"),
  tuitionMin: z.number().int().positive("Tuition min must be a positive integer"),
  tuitionMax: z.number().int().positive("Tuition max must be a positive integer"),
  currency: z.string(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  deletedAt: z.string().optional(),
});

export const createCourseSchema = z.object({
  universityId: z.uuid(),
  title: z.string().min(1, "Title is required"),
  totalCredits: z
    .number()
    .int()
    .positive("Total credits must be a positive integer"),
  code: z.string().min(1, "Code is required"),
  degreeType: z.enum(["Bachelor", "Master", "PhD"]),
  durationMonths: z
    .number()
    .int()
    .positive("Duration must be a positive integer"),
  tuitionMin: z.number().int().positive("Tuition min must be a positive integer"),
  tuitionMax: z.number().int().positive("Tuition max must be a positive integer"),
  currency: z.string(),
});

export const updateCourseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  totalCredits: z
    .number()
    .int()
    .positive("Total credits must be a positive integer"),
  code: z.string().min(1, "Code is required"),
  degreeType: z.enum(["Bachelor", "Master", "PhD"]),
  durationMonths: z
    .number()
    .int()
    .positive("Duration must be a positive integer"),
  tuitionMin: z.number().int().positive("Tuition min must be a positive integer"),
  tuitionMax: z.number().int().positive("Tuition max must be a positive integer"),
  currency: z.string(),
});

export const deleteCourseSchema = z.object({
  id: z.uuid(),
});

export type ReadCourseDto = z.infer<typeof readCourseSchema>;
export type CreateCourseDto = z.infer<typeof createCourseSchema>;
export type UpdateCourseDto = z.infer<typeof updateCourseSchema>;
export type DeleteCourseDto = z.infer<typeof deleteCourseSchema>;

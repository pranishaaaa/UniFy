import { z } from "zod";

export const readModuleSchema = z.object({
  id: z.uuid(),
  courseId: z.uuid(),
  title: z.string().min(1, "Title is required"),
  code: z.string().min(1, "Code is required"),
  description: z.string().nullable().optional(),
  credits: z.number().int().positive("Credits must be a positive integer"),
  semester: z.number().int().positive("Semester must be a positive integer"),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export const createModuleSchema = z.object({
  courseId: z.uuid(),
  title: z.string().min(1, "Title is required"),
  code: z.string().min(1, "Code is required"),
  description: z.string().nullable().optional(),
  credits: z.number().int().positive("Credits must be a positive integer"),
  semester: z.number().int().positive("Semester must be a positive integer"),
});

export const updateModuleSchema = z.object({
  title: z.string().min(1, "Title is required").optional(),
  code: z.string().min(1, "Code is required").optional(),
  description: z.string().nullable().optional(),
  credits: z
    .number()
    .int()
    .positive("Credits must be a positive integer")
    .optional(),
  semester: z
    .number()
    .int()
    .positive("Semester must be a positive integer")
    .optional(),
});

export const deleteModuleSchema = z.object({
  id: z.uuid(),
});

export type ReadModuleDto = z.infer<typeof readModuleSchema>;
export type CreateModuleDto = z.infer<typeof createModuleSchema>;
export type UpdateModuleDto = z.infer<typeof updateModuleSchema>;
export type DeleteModuleDto = z.infer<typeof deleteModuleSchema>;

import { z } from "zod";

export const readUniversitySchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  name: z.string().min(1, "Name is required"),
  description: z.string().nullable().optional(),
  location: z.string().min(1, "Location is required"),
  photos: z.array(z.string()),
  isApproved: z.boolean(),
  /** Sent with lists of universities, not with a single one. */
  coursesCount: z.number().int().optional(),
  createdAt: z.string(),
  updatedAt: z.string().nullable().optional(),
  deletedAt: z.string().nullable().optional(),
});

export const createUniversitySchema = z.object({
  userId: z.uuid().optional(),
  name: z.string().min(1, "Name is required"),
  description: z.string().nullable().optional(),
  location: z.string().min(1, "Location is required"),
  photos: z.array(z.string()),
  isApproved: z.boolean().default(false),
});

export const updateUniversitySchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  description: z.string().nullable().optional(),
  location: z.string().min(1, "Location is required").optional(),
  photos: z.array(z.string()).optional(),
  isApproved: z.boolean().optional(),
});

export const deleteUniversitySchema = z.object({
  id: z.uuid(),
});

export type ReadUniversityDto = z.infer<typeof readUniversitySchema>;
export type CreateUniversityDto = z.infer<typeof createUniversitySchema>;
export type UpdateUniversityDto = z.infer<typeof updateUniversitySchema>;
export type DeleteUniversityDto = z.infer<typeof deleteUniversitySchema>;

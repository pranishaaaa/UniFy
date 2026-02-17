import { z } from "zod";

export const readUniversitySchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  photos: z.array(z.string()).optional(),
  isApproved: z.boolean(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  deletedAt: z.string().optional(),
});

export const createUniversitySchema = z.object({
  userId: z.uuid(),
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  photos: z.array(z.string()).optional(),
  isApproved: z.boolean(),
});

export const updateUniversitySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  photos: z.array(z.string()).optional(),
  isApproved: z.boolean(),
});

export const deleteUniversitySchema = z.object({
  id: z.uuid(),
});

export type ReadUniversityDto = z.infer<typeof readUniversitySchema>;
export type CreateUniversityDto = z.infer<typeof createUniversitySchema>;
export type UpdateUniversityDto = z.infer<typeof updateUniversitySchema>;
export type DeleteUniversityDto = z.infer<typeof deleteUniversitySchema>;

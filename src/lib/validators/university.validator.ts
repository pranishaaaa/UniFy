import { create } from "domain";
import { z } from "zod";

export const readUniversitySchema = z.object({
  id: z.string(),
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  country: z.string().optional(),
  city: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  type: z.string().optional(),
  tags: z.array(z.string()).optional(),
  qsRank: z.number().optional(),
  courses: z.array(z.string()).optional(),
  reviews: z.array(z.string()).optional(),
  photos: z.array(z.string()).optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
});

export const createUniversitySchema = z.object({
  name: z.string().min(1, "Name is required"),
  address: z.string().min(1, "Address is required"),
  country: z.string().optional(),
  city: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  type: z.string().optional(),
  tags: z.array(z.string()).optional(),
  qsRank: z.number().optional(),
  courses: z.array(z.string()).optional(),
  reviews: z.array(z.string()).optional(),
  photos: z.array(z.string()).optional(),
});

export const updateUniversitySchema = z.object({
  name: z.string().optional(),
  address: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
  type: z.string().optional(),
  tags: z.array(z.string()).optional(),
  qsRank: z.number().optional(),
  courses: z.array(z.string()).optional(),
  reviews: z.array(z.string()).optional(),
  photos: z.array(z.string()).optional(),
});

export const deleteUniversitySchema = z.object({
  id: z.string(),
});

export type ReadUniversityDto = z.infer<typeof readUniversitySchema>;
export type CreateUniversityDto = z.infer<typeof createUniversitySchema>;
export type UpdateUniversityDto = z.infer<typeof updateUniversitySchema>;
export type DeleteUniversityDto = z.infer<typeof deleteUniversitySchema>;

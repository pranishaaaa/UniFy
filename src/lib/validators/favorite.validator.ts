import { z } from "zod";

export const readFavoriteSchema = z.object({
  id: z.uuid(),
  studentId: z.uuid(),
  universityId: z.uuid(),
  note: z.string().nullable().optional(),
  createdAt: z.string(),
});

export const createFavoriteSchema = z.object({
  universityId: z.uuid(),
  note: z
    .string()
    .trim()
    .max(500, "Note must be at most 500 characters")
    .optional(),
});

export const deleteFavoriteSchema = z.object({
  id: z.uuid(),
});

export type ReadFavoriteDto = z.infer<typeof readFavoriteSchema>;
export type CreateFavoriteDto = z.infer<typeof createFavoriteSchema>;
export type DeleteFavoriteDto = z.infer<typeof deleteFavoriteSchema>;

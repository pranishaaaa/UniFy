import { z } from "zod";

export const readReviewSchema = z.object({
  id: z.uuid(),
  studentId: z.uuid(),
  universityId: z.uuid(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().nullable().optional(),
  createdAt: z.string(),
  updatedAt: z.string().nullable().optional(),
});

export const createReviewSchema = z.object({
  universityId: z.uuid(),
  studentId: z.uuid(),
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  comment: z
    .string()
    .trim()
    .max(2000, "Comment must be at most 2000 characters")
    .optional(),
});

export const updateReviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5")
    .optional(),
  comment: z
    .string()
    .trim()
    .max(2000, "Comment must be at most 2000 characters")
    .optional(),
});

export const deleteReviewSchema = z.object({
  id: z.uuid(),
});

export type ReadReviewDto = z.infer<typeof readReviewSchema>;
export type CreateReviewDto = z.infer<typeof createReviewSchema>;
export type UpdateReviewDto = z.infer<typeof updateReviewSchema>;
export type DeleteReviewDto = z.infer<typeof deleteReviewSchema>;

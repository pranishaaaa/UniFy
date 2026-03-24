import { z } from "zod";

export const readNotificationSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  type: z.string().min(1).max(50),
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(1000),
  actionUrl: z.string().url().nullable().optional(),
  isRead: z.boolean(),
  createdAt: z.string(),
});

export const createNotificationSchema = z.object({
  userId: z.uuid(),
  type: z
    .string()
    .min(1, "Type is required")
    .max(50, "Type must be at most 50 characters"),
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  message: z
    .string()
    .min(1, "Message is required")
    .max(1000, "Message must be at most 1000 characters"),
  actionUrl: z.string().url().nullable().optional(),
});

export const markAsReadSchema = z.object({
  isRead: z.boolean(),
});

export const listNotificationsQuerySchema = z.object({
  unreadOnly: z
    .enum(["true", "false"])
    .default("false")
    .transform((v) => v === "true"),
  take: z
    .string()
    .optional()
    .transform((v) => (v ? parseInt(v, 10) : 50)),
  after: z.string().optional(),
});

export type ReadNotificationDto = z.infer<typeof readNotificationSchema>;
export type CreateNotificationDto = z.infer<typeof createNotificationSchema>;
export type MarkAsReadDto = z.infer<typeof markAsReadSchema>;
export type ListNotificationsQueryDto = z.infer<
  typeof listNotificationsQuerySchema
>;

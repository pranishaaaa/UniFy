import { z } from "zod";

export const readApplicationSchema = z.object({
    id: z.uuid(),
    studentId: z.uuid(),
    universityId: z.uuid(),
    status: z.enum(["Pending", "Accepted", "Rejected","Expired"]),
    cooldownUntil: z.string().optional(),
    createdAt: z.string(),
    updatedAt: z.string().optional(),
    deletedAt: z.string().optional(),
});

export const createApplicationSchema = z.object({
    studentId: z.uuid(),
    universityId: z.uuid(),
    status: z.enum(["Pending", "Accepted", "Rejected","Expired"]),
    cooldownUntil: z.string().optional(),
});

export const updateApplicationSchema = z.object({
    status: z.enum(["Pending", "Accepted", "Rejected","Expired"]),
    cooldownUntil: z.string().optional(),
});

export const deleteApplicationSchema = z.object({
    id: z.uuid(),
});

export type ReadApplicationDto = z.infer<typeof readApplicationSchema>;
export type CreateApplicationDto = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationDto = z.infer<typeof updateApplicationSchema>;
export type DeleteApplicationDto = z.infer<typeof deleteApplicationSchema>;
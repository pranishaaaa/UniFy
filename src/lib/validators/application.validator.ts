import { z } from "zod";

export const readApplicationSchema = z.object({
  id: z.uuid(),
  studentId: z.uuid().nullable().optional(),
  courseId: z.uuid(),
  applyType: z.enum(["Normal", "Quick"]),
  applicantFullName: z.string().nullable().optional(),
  applicantEmail: z.email().nullable().optional(),
  applicantPhone: z.string().nullable().optional(),
  applicantDateOfBirth: z.string().nullable().optional(),
  applicantNationality: z.string().nullable().optional(),
  applicantCurrentEducation: z.string().nullable().optional(),
  applicantGpa: z.string().nullable().optional(),
  applicantStatement: z.string().nullable().optional(),
  applicantDocuments: z.array(z.string()).optional(),
  status: z.enum(["Pending", "Accepted", "Rejected", "Expired"]),
  cooldownUntil: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string().optional(),
  deletedAt: z.string().optional(),
});

export const createApplicationSchema = z.object({
  studentId: z.uuid().optional(),
  courseId: z.uuid(),
  applyType: z.enum(["Normal", "Quick"]).default("Normal"),
  applicantFullName: z.string().trim().min(1).max(120).optional(),
  applicantEmail: z.email().optional(),
  applicantPhone: z.string().trim().min(5).max(30).optional(),
  applicantDateOfBirth: z.coerce.date().optional(),
  applicantNationality: z.string().trim().min(2).max(80).optional(),
  applicantCurrentEducation: z.string().trim().min(2).max(120).optional(),
  applicantGpa: z.string().trim().min(1).max(30).optional(),
  applicantStatement: z.string().trim().min(10).max(4000).optional(),
  applicantDocuments: z.array(z.string().trim().min(1)).optional(),
  status: z.enum(["Pending", "Accepted", "Rejected", "Expired"]).optional(),
  cooldownUntil: z.iso.datetime().optional(),
});

export const updateApplicationSchema = z.object({
  status: z.enum(["Pending", "Accepted", "Rejected", "Expired"]),
  cooldownUntil: z.string().optional(),
});

export const deleteApplicationSchema = z.object({
  id: z.uuid(),
});

export type ReadApplicationDto = z.infer<typeof readApplicationSchema>;
export type CreateApplicationDto = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationDto = z.infer<typeof updateApplicationSchema>;
export type DeleteApplicationDto = z.infer<typeof deleteApplicationSchema>;

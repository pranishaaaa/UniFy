import { Role } from "@/generated/prisma/enums";
import { z } from "zod";

const usernameRegex = /^[a-zA-Z0-9_]+$/;
const phoneNumberRegex = /^\+?[1-9]\d{1,14}$/;
const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#\$%\^&\*\(\)\-\_\+=\[\]\{\};:'",.<>\/?\\|`~])[^\s]{8,32}$/;

const registerUserSchema = z
  .object({
    // Admins are created with `npm run setup:production`, never by signing up.
    role: z.enum([Role.Student, Role.University], {
      error: "User role must be either Student or University",
    }),
    username: z
      .string()
      .min(3, { error: "Username must be at least 3 characters" })
      .max(30, { error: "Username must be at most 30 characters" })
      .regex(usernameRegex, {
        error: "Username can contain only letters, numbers and underscores",
      }),
    email: z.email({ error: "Invalid email address" }),
    phone: z
      .union([
        z.string().regex(phoneNumberRegex, { error: "Invalid phone number" }),
        z.literal(""),
        z.undefined(),
      ])
      .optional(),
    avatar: z
      .union([
        z.url({ error: "Avatar must be a valid URL" }),
        z.literal(""),
        z.undefined(),
      ])
      .optional(),
    password: z
      .string()
      .min(8, { error: "Password must be at least 8 characters" })
      .max(32)
      .regex(strongPasswordRegex, {
        error:
          "Password must include at least one uppercase letter, one lowercase letter, one number and one special character, and contain no spaces",
      }),
    confirmPassword: z.string(),

    // For Student users
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    dateOfBirth: z.date().optional(),

    // For University users
    universityName: z.string().trim().max(200).optional(),
    universityLocation: z.string().trim().max(200).optional(),
    universityDescription: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords do not match",
  });

const loginUserSchema = z.object({
  email: z.email({ error: "Invalid email address" }),
  password: z
    .string()
    .min(8, { error: "Password must be at least 8 characters" })
    .max(32),
});

const readUserSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  email: z.email(),
  phone: z.string().nullable().optional(),
  avatar: z.string().optional(),
  role: z.enum(Role),
  isActive: z.boolean(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date().nullable().optional(),
  deactivatedAt: z.coerce.date().nullable().optional(),
});

export type RegisterUserDto = z.infer<typeof registerUserSchema>;
export type LoginUserDto = z.infer<typeof loginUserSchema>;
export type ReadUserDto = z.infer<typeof readUserSchema>;

export { registerUserSchema, loginUserSchema, readUserSchema };

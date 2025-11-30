import { z } from "zod";

const usernameRegex = /^[a-zA-Z0-9_]+$/;
const e164Regex = /^\+?[1-9]\d{1,14}$/;
const strongPasswordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#\$%\^&\*\(\)\-\_\+=\[\]\{\};:'",.<>\/?\\|`~])[^\s]{8,32}$/;

const registerUserSchema = z
  .object({
    username: z
      .string()
      .min(3, { message: "Username must be at least 3 characters" })
      .max(30, { message: "Username must be at most 30 characters" })
      .regex(usernameRegex, {
        message: "Username can contain only letters, numbers and underscores",
      }),
    email: z.email({ message: "Invalid email address" }),
    phone: z
      .union([
        z.string().regex(e164Regex, { message: "Invalid phone number" }),
        z.literal(""),
        z.undefined(),
      ])
      .optional(),
    avatar: z
      .union([
        z.url({ message: "Avatar must be a valid URL" }),
        z.literal(""),
        z.undefined(),
      ])
      .optional(),
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .max(32)
      .regex(strongPasswordRegex, {
        message:
          "Password must include at least one uppercase letter, one lowercase letter, one number and one special character, and contain no spaces",
      }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

const loginUserSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters" })
    .max(32),
});

const readUserSchema = z.object({
  id: z.uuid(),
  username: z.string(),
  email: z.email(),
  phone: z.string().nullable().optional(),
  avatar: z.string().optional(),
  createdAt: z.union([z.iso.datetime?.() ?? z.string(), z.date()]),
  updatedAt: z
    .union([z.iso.datetime?.() ?? z.string(), z.date()])
    .nullable()
    .optional(),
});

export type RegisterUserDto = z.infer<typeof registerUserSchema>;
export type LoginUserDto = z.infer<typeof loginUserSchema>;
export type ReadUserDto = z.infer<typeof readUserSchema>;

export { registerUserSchema, loginUserSchema, readUserSchema };

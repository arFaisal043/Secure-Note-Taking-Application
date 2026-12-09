import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Invalid email address")
  .max(254, "Email is too long")
  .toLowerCase();

const passwordSchema = z
    .string()
	.min(8, "Password must be at least 8 characters long")
	.max(64, "Password must not exceed 64 characters")
	.regex(/[A-Z]/, "Password must contain at least one uppercase letter")
	.regex(/[a-z]/, "Password must contain at least one lowercase letter")
	.regex(/[0-9]/, "Password must contain at least one number")
	.regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
	.refine((val) => !/\s/.test(val), "Password cannot contain spaces")

const interestsSchema = z
  .array(
    z.string()
      .trim()
      .min(1, "Interest cannot be empty")
      .max(50, "Interest is too long")
  )
  .max(10, "Maximum 10 interests allowed")
  .default([])
  .refine(
    (items) => new Set(items.map(i => i.toLowerCase())).size === items.length,
    "Duplicate interests are not allowed"
  );

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name cannot exceed 50 characters"),

    email: emailSchema,
    password: passwordSchema,
    interests: interestsSchema,
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
  })
  .strict();

export const demoLoginSchema = z
  .object({
    role: z.enum(["user", "admin"]),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type DemoLoginInput = z.infer<typeof demoLoginSchema>;

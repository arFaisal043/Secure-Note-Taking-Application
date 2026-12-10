import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .min(1, "Email is required")
  .email("Invalid email address")
  .max(254, "Email is too long")
  .toLowerCase();

const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters long")
  .max(64, "Password must not exceed 64 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character")
  .refine((val) => !/\s/.test(val), "Password cannot contain spaces");

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters")
  .max(50, "Name cannot exceed 50 characters");

export const parseInterests = (raw: string): string[] =>
  raw
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const interestsArraySchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Interest cannot be empty")
      .max(50, "Interest cannot exceed 50 characters")
  )
  .max(10, "Maximum 10 interests allowed")
  .refine(
    (items) => new Set(items.map((item) => item.toLowerCase())).size === items.length,
    "Duplicate interests are not allowed"
  );

export const loginSchema = z.object({
  email: emailSchema,
  password: strongPasswordSchema,
});

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: strongPasswordSchema,
  interests: z.string().transform(parseInterests).pipe(interestsArraySchema),
});

export const noteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(100, "Title cannot exceed 100 characters"),
  content: z
    .string()
    .trim()
    .min(1, "Content is required")
    .max(10000, "Content cannot exceed 10000 characters"),
});

export const adminCreateUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(72, "Password cannot exceed 72 characters"),
  role: z.enum(["user", "admin"]),
  interests: z.string().transform(parseInterests).pipe(interestsArraySchema),
});

export const adminUpdateUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  role: z.enum(["user", "admin"]),
  interests: z.string().transform(parseInterests).pipe(interestsArraySchema),
});

export const userIdLookupSchema = z.object({
  userId: z
    .string()
    .trim()
    .min(1, "User ID is required")
    .regex(/^[0-9a-fA-F]{24}$/, "User ID must be a valid 24-character hex ID"),
});

export type FieldErrors = Record<string, string>;

export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; fieldErrors: FieldErrors };

export function validateForm<T extends z.ZodType>(
  schema: T,
  values: unknown
): ValidationResult<z.output<T>> {
  const result = schema.safeParse(values);
  if (result.success) {
    return { success: true, data: result.data };
  }

  const fieldErrors: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? "_form");
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return { success: false, fieldErrors };
}

export function inputClassName(hasError: boolean, extra = ""): string {
  const border = hasError
    ? "border-light-error focus:border-light-error focus:ring-1 focus:ring-light-error"
    : "border-light-outline-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary";
  return `w-full px-3.5 py-2.5 rounded-lg bg-light-surface-container-lowest border font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none transition-colors duration-state-change ease-state-change ${border} ${extra}`.trim();
}

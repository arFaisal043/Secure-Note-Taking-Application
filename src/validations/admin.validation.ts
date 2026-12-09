
import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z.string().trim().email().max(254).toLowerCase(),
  password: z.string().min(8).max(72),
  role: z.enum(["user", "admin"]).default("user"),
  interests: z.array(z.string().trim().min(1).max(50)).max(10).default([]),
}).strict();

export const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(50).optional(),
  email: z.string().trim().email().max(254).toLowerCase().optional(),
  role: z.enum(["user", "admin"]).optional(),
  interests: z.array(z.string().trim().min(1).max(50)).max(10).optional(),
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field is required"
);

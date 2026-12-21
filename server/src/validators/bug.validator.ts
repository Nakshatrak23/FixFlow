
import { z } from "zod";

export const createBugSchema = z.object({
  title: z.string()
    .trim()
    .min(3, "Bug title must contain at least 3 characters")
    .max(150, "Bug title cannot exceed 150 characters"),

  description: z.string()
    .trim()
    .min(1, "Description is required")
    .max(2000, "Description cannot exceed 2000 characters"),

  projectId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid project ID"),

  assigneeId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignee ID")
    .optional(),

  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
    .optional(),

  dueDate: z.iso.datetime().optional(),
});

export const updateBugSchema = z.object({
  title: z.string()
    .trim()
    .min(3, "Bug title must contain at least 3 characters")
    .max(150, "Bug title cannot exceed 150 characters")
    .optional(),

  description: z.string()
    .trim()
    .min(1, "Description is required")
    .max(2000, "Description cannot exceed 2000 characters")
    .optional(),

  assigneeId: z.string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid assignee ID")
    .nullable()
    .optional(),

  priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
    .optional(),

  dueDate: z.iso.datetime()
    .nullable()
    .optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided for update",
  }
);

export type CreateBugInput = z.infer<typeof createBugSchema>;
export type UpdateBugInput = z.infer<typeof updateBugSchema>;

export const updateBugStatusSchema = z.object({
  status: z.enum([
    "OPEN",
    "IN_PROGRESS",
    "IN_REVIEW",
    "RESOLVED",
    "CLOSED",
    "REOPENED",
  ]),
});

export type UpdateBugStatusInput = z.infer<
  typeof updateBugStatusSchema
>;

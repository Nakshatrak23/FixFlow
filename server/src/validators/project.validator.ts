
import { z } from "zod";

export const createProjectSchema = z.object({
  name: z.string()
    .trim()
    .min(3, "Project name must contain at least 3 characters")
    .max(100, "Project name cannot exceed 100 characters"),

  description: z.string()
    .trim()
    .max(500, "Description cannot exceed 500 characters")
    .optional(),

  key: z.string()
    .trim()
    .toUpperCase()
    .min(2, "Project key must contain at least 2 characters")
    .max(10, "Project key cannot exceed 10 characters")
    .regex(/^[A-Z0-9]+$/, "Project key must contain only letters and numbers"),
});

export type CreateProjectInput = z.infer<
  typeof createProjectSchema
>;

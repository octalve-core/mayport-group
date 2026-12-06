import { z } from "zod";
const slug = z
  .string()
  .trim()
  .min(2)
  .max(220)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const pageMutationSchema = z.object({
  slug,
  title: z.string().trim().min(2).max(220),
  excerpt: z.string().trim().max(500).optional(),
  status: z.enum(["draft", "review", "published", "archived"]),
  content: z.record(z.string(), z.unknown()),
  seo: z
    .object({
      title: z.string().max(70).optional(),
      description: z.string().max(170).optional(),
      image: z.string().max(500).optional(),
    })
    .optional(),
});
export const projectMutationSchema = z.object({
  slug,
  title: z.string().trim().min(2).max(220),
  category: z.string().trim().min(2).max(100),
  location: z.string().trim().max(220).optional(),
  summary: z.string().trim().min(20).max(1000),
  status: z.enum(["draft", "current", "completed", "archived"]),
  content: z.record(z.string(), z.unknown()),
});

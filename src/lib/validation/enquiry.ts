import { z } from "zod";
export const enquirySchema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.email().max(320),
  phone: z.string().trim().max(40).optional(),
  organisation: z.string().trim().max(180).optional(),
  type: z.enum([
    "service",
    "partnership",
    "vendor",
    "media",
    "career",
    "general",
  ]),
  message: z.string().trim().min(10).max(5000),
  companyWebsite: z.string().max(0).optional(),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;

import { z } from "zod";
export const signInSchema = z.object({
  email: z
    .email()
    .max(320)
    .transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(256),
  turnstileToken: z.string().max(4096).optional(),
});

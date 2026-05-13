/**
 * Account validation schemas.
 * Profile update and password change.
 */

import { z } from "zod";

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be at most 100 characters"),
  email: z.email("Please enter a valid email address"),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(8, "Password must be at least 8 characters"),
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .max(128, "Password must be at most 128 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type TProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type TPasswordChangeInput = z.infer<typeof passwordChangeSchema>;

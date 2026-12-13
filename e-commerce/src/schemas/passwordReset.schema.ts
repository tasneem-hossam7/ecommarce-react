import { z } from "zod";

export const forgotPasswordEmailSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
});

export const passwordResetCodeSchema = z.object({
  resetCode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Enter the 6-digit verification code"),
});

export const resetPasswordFormSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmation: z
      .string()
      .min(8, "Confirm your password using at least 8 characters"),
  })
  .refine((values) => values.password === values.confirmation, {
    message: "Passwords do not match",
    path: ["confirmation"],
  });

export const resetPasswordRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export type ForgotPasswordEmailValues = z.infer<
  typeof forgotPasswordEmailSchema
>;
export type PasswordResetCodeValues = z.infer<typeof passwordResetCodeSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordFormSchema>;

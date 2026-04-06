/**
 * loginSchema.ts
 *
 * Zod validation schema for the login form.
 * Used with React Hook Form via @hookform/resolvers/zod.
 */

import { z } from 'zod';

const MAX_USERNAME_LENGTH = 100;
const MAX_PASSWORD_LENGTH = 128;

export const loginSchema = z.object({
  userName: z
    .string()
    .trim()
    .min(1, 'Username is required')
    .max(MAX_USERNAME_LENGTH, `Username must be at most ${MAX_USERNAME_LENGTH} characters`),
  password: z
    .string()
    .trim()
    .min(1, 'Password is required')
    .max(MAX_PASSWORD_LENGTH, `Password must be at most ${MAX_PASSWORD_LENGTH} characters`),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

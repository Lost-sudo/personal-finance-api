import { z } from 'zod';

/**
 * Mirrors the register name rules (trim, 1–50). `strictObject` rejects
 * read-only fields (email, id, status, dates, …) — only names are
 * editable, and unknown keys fail validation instead of being ignored.
 */
export const updateProfileSchema = z.strictObject({
  firstName: z
    .string()
    .trim()
    .min(1, 'First name is required')
    .max(50, 'First name must not exceed 50 characters'),
  lastName: z
    .string()
    .trim()
    .min(1, 'Last name is required')
    .max(50, 'Last name must not exceed 50 characters'),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;

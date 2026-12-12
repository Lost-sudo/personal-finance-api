import { z } from 'zod';

export const updateResourceDtoSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255).optional(),
  description: z.string().optional(),
  // isActive: z.boolean().optional(),
  // updatedAt will be set by service
});

export type UpdateResourceDto = z.infer<typeof updateResourceDtoSchema>;
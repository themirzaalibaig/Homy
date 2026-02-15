import { z } from 'zod';

export const createSavedSearchSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  filters: z.record(z.string(), z.unknown()),
});

export type CreateSavedSearchInput = z.infer<typeof createSavedSearchSchema>;

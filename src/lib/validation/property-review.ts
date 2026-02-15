import { z } from 'zod';

export const createPropertyReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  title: z.string().max(200).optional(),
  comment: z.string().min(1, 'Comment is required').max(2000),
});

export const propertyReviewQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(['newest', 'highest', 'lowest']).default('newest'),
});

export type CreatePropertyReviewInput = z.infer<typeof createPropertyReviewSchema>;

import { z } from 'zod';

export const createReviewSchema = z.object({
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  title: z.string().max(200).optional(),
  comment: z.string().min(1, 'Comment is required').max(1000),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;

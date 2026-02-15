import { z } from 'zod';

export const createCommentSchema = z.object({
  content: z.string().min(1, 'Comment is required').max(2000),
});

export const blogQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  categoryId: z.string().uuid().optional(),
  tagId: z.string().uuid().optional(),
  search: z.string().optional(),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type BlogQueryInput = z.infer<typeof blogQuerySchema>;

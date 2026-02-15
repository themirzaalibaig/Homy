import { z } from 'zod';

export const createMessageSchema = z.object({
  receiverId: z.string().uuid(),
  subject: z.string().min(1, 'Subject is required').max(200),
  body: z.string().min(1, 'Message body is required'),
  propertyId: z.string().uuid().optional(),
});

export const messageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  folder: z.enum(['all', 'inbox', 'sent', 'read', 'unread', 'important', 'trash']).default('all'),
});

export type CreateMessageInput = z.infer<typeof createMessageSchema>;
export type MessageQueryInput = z.infer<typeof messageQuerySchema>;

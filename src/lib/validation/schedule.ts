import { z } from 'zod';

export const createScheduleSchema = z.object({
  propertyId: z.string().uuid(),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required').max(10),
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email'),
  phone: z.string().max(20).optional(),
  message: z.string().optional(),
});

export type CreateScheduleInput = z.infer<typeof createScheduleSchema>;

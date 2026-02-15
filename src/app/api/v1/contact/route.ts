import { NextRequest } from 'next/server';
import {
  successResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { contactSchema } from '@/lib/validation/contact';

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const body = await request.json();
    const result = contactSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    // In production, this would send an email or store in DB
    // For now, just acknowledge receipt
    console.log('Contact form submission:', result.data);

    return successResponse(null, 'Message received. We will get back to you shortly.');
  });

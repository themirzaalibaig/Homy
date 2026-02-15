import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  successResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { z } from 'zod';

const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const body = await request.json();
    const result = forgotPasswordSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { email } = result.data;

    // Check if user exists (don't reveal if they don't)
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true },
    });

    if (user) {
      // In production: generate reset token, store it, send email
      // For now, log it
      console.log(`Password reset requested for user: ${user.id}`);
    }

    // Always return success to prevent email enumeration
    return successResponse(
      null,
      'If an account exists with that email, a password reset link has been sent.'
    );
  });

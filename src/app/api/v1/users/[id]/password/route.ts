import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth, comparePassword, hashPassword } from '@/lib/auth';
import {
  successResponse,
  errorResponse,
  unauthorizedResponse,
  forbiddenResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode, ApiErrorCode } from '@/types/api';
import { changePasswordSchema } from '@/lib/validation/auth';

export const PUT = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;

    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    if (authUser.id !== id) {
      return forbiddenResponse('You can only change your own password');
    }

    const body = await request.json();
    const result = changePasswordSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { currentPassword, newPassword } = result.data;

    const user = await prisma.user.findUnique({
      where: { id },
      select: { password: true },
    });

    if (!user) {
      return unauthorizedResponse('User not found');
    }

    const isValid = await comparePassword(currentPassword, user.password);
    if (!isValid) {
      return errorResponse(
        'Current password is incorrect',
        HttpStatusCode.BAD_REQUEST,
        [],
        ApiErrorCode.VALIDATION_ERROR
      );
    }

    const hashed = await hashPassword(newPassword);
    await prisma.user.update({
      where: { id },
      data: { password: hashed },
    });

    return successResponse(null, 'Password changed successfully');
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { updateProfileSchema } from '@/lib/validation/auth';

export const GET = (
  _request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        role: true,
        avatar: true,
        bio: true,
        phone: true,
        socialLinks: true,
        address: true,
        city: true,
        country: true,
        zipCode: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return notFoundResponse('User');
    }

    return successResponse(user, 'User profile retrieved successfully');
  });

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
      return forbiddenResponse('You can only update your own profile');
    }

    const body = await request.json();

    const result = updateProfileSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: result.data,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        bio: true,
        phone: true,
        socialLinks: true,
        address: true,
        city: true,
        country: true,
        zipCode: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return successResponse(updatedUser, 'Profile updated successfully');
  });

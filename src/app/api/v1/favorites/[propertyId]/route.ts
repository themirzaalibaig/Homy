import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const DELETE = (
  request: NextRequest,
  { params }: { params: { propertyId: string } }
) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { propertyId } = params;

    const existing = await prisma.favorite.findUnique({
      where: { userId_propertyId: { userId: authUser.id, propertyId } },
    });

    if (!existing) {
      return notFoundResponse('Favorite');
    }

    await prisma.favorite.delete({
      where: { userId_propertyId: { userId: authUser.id, propertyId } },
    });

    return successResponse(null, 'Removed from favorites');
  });

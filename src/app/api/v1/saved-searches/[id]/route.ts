import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const DELETE = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { id } = params;

    const savedSearch = await prisma.savedSearch.findUnique({ where: { id } });
    if (!savedSearch) {
      return notFoundResponse('Saved search');
    }

    if (savedSearch.userId !== authUser.id) {
      return forbiddenResponse('You can only delete your own saved searches');
    }

    await prisma.savedSearch.delete({ where: { id } });

    return successResponse(null, 'Saved search deleted successfully');
  });

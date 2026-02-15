import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  unauthorizedResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { createSavedSearchSchema } from '@/lib/validation/saved-search';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const savedSearches = await prisma.savedSearch.findMany({
      where: { userId: authUser.id },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(savedSearches, 'Saved searches retrieved successfully');
  });

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const result = createSavedSearchSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const savedSearch = await prisma.savedSearch.create({
      data: {
        name: result.data.name,
        filters: result.data.filters as Record<string, string | number | boolean>,
        userId: authUser.id,
      },
    });

    return successResponse(savedSearch, 'Search saved successfully', HttpStatusCode.CREATED);
  });

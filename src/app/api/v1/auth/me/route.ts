import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  unauthorizedResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const user = await requireAuth(request);

    if (!user) {
      return unauthorizedResponse();
    }

    return successResponse(user, 'User profile retrieved successfully');
  });

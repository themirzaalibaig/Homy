import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  successResponse,
  notFoundResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const GET = (
  _request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { slug } = params;

    const service = await prisma.service.findUnique({ where: { slug } });
    if (!service || !service.isActive) {
      return notFoundResponse('Service');
    }

    return successResponse(service, 'Service retrieved successfully');
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, withErrorHandler } from '@/lib/api-response';

export const GET = (_request: NextRequest) =>
  withErrorHandler(async () => {
    const services = await prisma.service.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });

    return successResponse(services, 'Services retrieved successfully');
  });

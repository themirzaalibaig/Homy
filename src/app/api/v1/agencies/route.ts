import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  paginatedResponse,
  withErrorHandler,
  buildPaginationMeta,
} from '@/lib/api-response';
import { paginationSchema } from '@/lib/validation/common';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const { page, limit } = paginationSchema.parse(searchParams);

    const [agencies, totalItems] = await Promise.all([
      prisma.agency.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { name: 'asc' },
        include: {
          _count: { select: { agents: true, reviews: true } },
        },
      }),
      prisma.agency.count(),
    ]);

    return paginatedResponse(
      agencies,
      buildPaginationMeta(page, limit, totalItems),
      'Agencies retrieved successfully'
    );
  });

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

    const [agents, totalItems] = await Promise.all([
      prisma.agent.findMany({
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: { id: true, name: true, avatar: true, phone: true, city: true, country: true },
          },
          agency: { select: { id: true, name: true, slug: true } },
          _count: { select: { properties: true } },
        },
      }),
      prisma.agent.count(),
    ]);

    return paginatedResponse(
      agents,
      buildPaginationMeta(page, limit, totalItems),
      'Agents retrieved successfully'
    );
  });

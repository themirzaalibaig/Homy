import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  paginatedResponse,
  withErrorHandler,
  buildPaginationMeta,
} from '@/lib/api-response';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(50, parseInt(searchParams.get('limit') ?? '20'));

    const [reviews, totalItems] = await Promise.all([
      prisma.propertyReview.findMany({
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { id: true, name: true, avatar: true } },
          property: { select: { id: true, title: true, slug: true } },
        },
      }),
      prisma.propertyReview.count(),
    ]);

    return paginatedResponse(
      reviews,
      buildPaginationMeta(page, limit, totalItems),
      'Reviews retrieved'
    );
  });

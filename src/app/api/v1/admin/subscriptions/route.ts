import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  paginatedResponse,
  withErrorHandler,
  buildPaginationMeta,
} from '@/lib/api-response';
import { Prisma } from '@prisma/client';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(50, parseInt(searchParams.get('limit') ?? '20'));
    const status = searchParams.get('status');

    const where: Prisma.SubscriptionWhereInput = {};
    if (status) where.status = status;

    const [subscriptions, totalItems] = await Promise.all([
      prisma.subscription.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { startDate: 'desc' },
        include: {
          user: { select: { id: true, name: true, email: true } },
          pricingPlan: { select: { id: true, name: true, price: true, tier: true } },
        },
      }),
      prisma.subscription.count({ where }),
    ]);

    return paginatedResponse(
      subscriptions,
      buildPaginationMeta(page, limit, totalItems),
      'Subscriptions retrieved'
    );
  });

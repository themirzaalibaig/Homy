import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  paginatedResponse,
  notFoundResponse,
  unauthorizedResponse,
  conflictResponse,
  validationErrorResponse,
  withErrorHandler,
  buildPaginationMeta,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { createReviewSchema } from '@/lib/validation/review';
import { z } from 'zod';

const reviewQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  sort: z.enum(['newest', 'highest', 'lowest']).default('newest'),
});

export const GET = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;
    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const { page, limit, sort } = reviewQuerySchema.parse(searchParams);

    const orderBy =
      sort === 'highest' ? { rating: 'desc' as const }
      : sort === 'lowest' ? { rating: 'asc' as const }
      : { createdAt: 'desc' as const };

    const [reviews, totalItems] = await Promise.all([
      prisma.review.findMany({
        where: { agencyId: id },
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      }),
      prisma.review.count({ where: { agencyId: id } }),
    ]);

    return paginatedResponse(
      reviews,
      buildPaginationMeta(page, limit, totalItems),
      'Reviews retrieved successfully'
    );
  });

export const POST = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { id: agencyId } = params;

    const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
    if (!agency) {
      return notFoundResponse('Agency');
    }

    const body = await request.json();
    const result = createReviewSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    // Check if already reviewed
    const existing = await prisma.review.findUnique({
      where: { userId_agencyId: { userId: authUser.id, agencyId } },
    });

    if (existing) {
      return conflictResponse('You have already reviewed this agency');
    }

    const review = await prisma.review.create({
      data: {
        ...result.data,
        userId: authUser.id,
        agencyId,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    // Recalculate average rating
    const aggregate = await prisma.review.aggregate({
      where: { agencyId },
      _avg: { rating: true },
      _count: true,
    });

    await prisma.agency.update({
      where: { id: agencyId },
      data: {
        averageRating: aggregate._avg.rating || 0,
        reviewCount: aggregate._count,
      },
    });

    return successResponse(review, 'Review submitted successfully', HttpStatusCode.CREATED);
  });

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
import {
  createPropertyReviewSchema,
  propertyReviewQuerySchema,
} from '@/lib/validation/property-review';

export const GET = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;

    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const { page, limit, sort } = propertyReviewQuerySchema.parse(searchParams);

    const orderBy =
      sort === 'highest' ? { rating: 'desc' as const }
      : sort === 'lowest' ? { rating: 'asc' as const }
      : { createdAt: 'desc' as const };

    const [reviews, totalItems] = await Promise.all([
      prisma.propertyReview.findMany({
        where: { propertyId: id },
        skip: (page - 1) * limit,
        take: limit,
        orderBy,
        include: {
          user: { select: { id: true, name: true, avatar: true } },
        },
      }),
      prisma.propertyReview.count({ where: { propertyId: id } }),
    ]);

    return paginatedResponse(
      reviews,
      buildPaginationMeta(page, limit, totalItems),
      'Property reviews retrieved successfully'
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

    const { id: propertyId } = params;

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      select: { id: true },
    });

    if (!property) {
      return notFoundResponse('Property');
    }

    const body = await request.json();
    const result = createPropertyReviewSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const existing = await prisma.propertyReview.findUnique({
      where: { userId_propertyId: { userId: authUser.id, propertyId } },
    });

    if (existing) {
      return conflictResponse('You have already reviewed this property');
    }

    const review = await prisma.propertyReview.create({
      data: {
        ...result.data,
        userId: authUser.id,
        propertyId,
      },
      include: {
        user: { select: { id: true, name: true, avatar: true } },
      },
    });

    return successResponse(review, 'Review submitted successfully', HttpStatusCode.CREATED);
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  paginatedResponse,
  unauthorizedResponse,
  validationErrorResponse,
  withErrorHandler,
  buildPaginationMeta,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { paginationSchema } from '@/lib/validation/common';
import { z } from 'zod';

const addFavoriteSchema = z.object({
  propertyId: z.string().uuid(),
});

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const { page, limit } = paginationSchema.parse(searchParams);

    const [favorites, totalItems] = await Promise.all([
      prisma.favorite.findMany({
        where: { userId: authUser.id },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            include: {
              images: { orderBy: { order: 'asc' }, take: 1 },
              category: true,
            },
          },
        },
      }),
      prisma.favorite.count({ where: { userId: authUser.id } }),
    ]);

    return paginatedResponse(
      favorites,
      buildPaginationMeta(page, limit, totalItems),
      'Favorites retrieved successfully'
    );
  });

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const result = addFavoriteSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { propertyId } = result.data;

    // Idempotent upsert
    const existing = await prisma.favorite.findUnique({
      where: { userId_propertyId: { userId: authUser.id, propertyId } },
    });

    if (existing) {
      return successResponse(existing, 'Property already in favorites');
    }

    const favorite = await prisma.favorite.create({
      data: { userId: authUser.id, propertyId },
      include: { property: { select: { id: true, title: true } } },
    });

    return successResponse(favorite, 'Added to favorites', HttpStatusCode.CREATED);
  });

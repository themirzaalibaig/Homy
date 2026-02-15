import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  successResponse,
  notFoundResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const GET = (
  _request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;

    const property = await prisma.property.findUnique({
      where: { id },
      select: { categoryId: true, price: true, city: true },
    });

    if (!property) {
      return notFoundResponse('Property');
    }

    const price = Number(property.price);
    const similar = await prisma.property.findMany({
      where: {
        id: { not: id },
        categoryId: property.categoryId,
        price: { gte: price * 0.5, lte: price * 1.5 },
      },
      take: 6,
      orderBy: [
        { city: property.city ? 'asc' : 'desc' },
        { createdAt: 'desc' },
      ],
      include: {
        images: { orderBy: { order: 'asc' }, take: 1 },
        category: true,
      },
    });

    return successResponse(similar, 'Similar properties retrieved successfully');
  });

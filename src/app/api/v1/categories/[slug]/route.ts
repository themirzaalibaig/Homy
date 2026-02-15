import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  paginatedResponse,
  notFoundResponse,
  withErrorHandler,
  buildPaginationMeta,
} from '@/lib/api-response';
import { paginationSchema } from '@/lib/validation/common';

export const GET = (
  request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { slug } = params;

    const category = await prisma.category.findUnique({ where: { slug } });
    if (!category) {
      return notFoundResponse('Category');
    }

    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const { page, limit } = paginationSchema.parse(searchParams);

    const [properties, totalItems] = await Promise.all([
      prisma.property.findMany({
        where: { categoryId: category.id },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          images: { orderBy: { order: 'asc' }, take: 1 },
          category: true,
        },
      }),
      prisma.property.count({ where: { categoryId: category.id } }),
    ]);

    return paginatedResponse(
      properties,
      buildPaginationMeta(page, limit, totalItems),
      `Properties in ${category.name} retrieved successfully`
    );
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  successResponse,
  paginatedResponse,
  notFoundResponse,
  validationErrorResponse,
  withErrorHandler,
  buildPaginationMeta,
} from '@/lib/api-response';
import { paginationSchema, generateSlug } from '@/lib/validation/common';
import { z } from 'zod';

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

const updateCategorySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  icon: z.string().optional(),
});

export const PUT = (
  request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const category = await prisma.category.findUnique({ where: { slug: params.slug } });
    if (!category) return notFoundResponse('Category');

    const body = await request.json();
    const result = updateCategorySchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const data: any = { ...result.data };
    if (result.data.name) data.slug = generateSlug(result.data.name);

    const updated = await prisma.category.update({ where: { slug: params.slug }, data });
    return successResponse(updated, 'Category updated');
  });

export const DELETE = (
  request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const category = await prisma.category.findUnique({ where: { slug: params.slug } });
    if (!category) return notFoundResponse('Category');

    await prisma.category.delete({ where: { slug: params.slug } });
    return successResponse(null, 'Category deleted');
  });

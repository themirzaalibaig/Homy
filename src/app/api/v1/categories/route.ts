import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  successResponse,
  validationErrorResponse,
  withErrorHandler,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { generateSlug } from '@/lib/validation/common';
import { z } from 'zod';

export const GET = (_request: NextRequest) =>
  withErrorHandler(async () => {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { properties: true } } },
    });

    return successResponse(categories, 'Categories retrieved successfully');
  });

const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  icon: z.string().optional(),
});

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const body = await request.json();
    const result = createCategorySchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const slug = generateSlug(result.data.name);
    const category = await prisma.category.create({
      data: { ...result.data, slug },
    });

    return successResponse(category, 'Category created', HttpStatusCode.CREATED);
  });

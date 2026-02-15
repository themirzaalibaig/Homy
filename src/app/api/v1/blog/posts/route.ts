import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  paginatedResponse,
  validationErrorResponse,
  withErrorHandler,
  buildPaginationMeta,
  parseZodError,
} from '@/lib/api-response';
import { blogQuerySchema } from '@/lib/validation/blog';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const result = blogQuerySchema.safeParse(searchParams);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { page, limit, categoryId, tagId, search } = result.data;

    const where: Record<string, unknown> = { published: true };

    if (categoryId) where.categoryId = categoryId;
    if (tagId) where.tags = { some: { tagId } };
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [posts, totalItems] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          author: { select: { id: true, name: true, avatar: true } },
          category: true,
          tags: { include: { tag: true } },
          _count: { select: { comments: true } },
        },
      }),
      prisma.blogPost.count({ where }),
    ]);

    return paginatedResponse(
      posts,
      buildPaginationMeta(page, limit, totalItems),
      'Blog posts retrieved successfully'
    );
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  successResponse,
  paginatedResponse,
  validationErrorResponse,
  withErrorHandler,
  buildPaginationMeta,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { blogQuerySchema } from '@/lib/validation/blog';
import { generateSlug } from '@/lib/validation/common';
import { z } from 'zod';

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

const createPostSchema = z.object({
  title: z.string().min(1).max(300),
  content: z.string().min(1),
  excerpt: z.string().max(500).optional(),
  coverImage: z.string().optional(),
  published: z.boolean().default(false),
  categoryId: z.string().uuid().optional(),
  tagIds: z.array(z.string().uuid()).optional(),
});

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const body = await request.json();
    const result = createPostSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const { tagIds, ...postData } = result.data;
    const slug = generateSlug(postData.title) + '-' + Date.now();

    const post = await prisma.blogPost.create({
      data: {
        ...postData,
        slug,
        authorId: user!.id,
        tags: tagIds?.length
          ? { createMany: { data: tagIds.map((tagId) => ({ tagId })) } }
          : undefined,
      },
      include: {
        author: { select: { id: true, name: true } },
        tags: { include: { tag: true } },
      },
    });

    return successResponse(post, 'Blog post created', HttpStatusCode.CREATED);
  });

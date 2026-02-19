import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  successResponse,
  notFoundResponse,
  validationErrorResponse,
  withErrorHandler,
} from '@/lib/api-response';
import { z } from 'zod';

export const GET = (
  _request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { slug } = params;

    const post = await prisma.blogPost.findUnique({
      where: { slug },
      include: {
        author: { select: { id: true, name: true, avatar: true, bio: true } },
        category: true,
        tags: { include: { tag: true } },
        comments: {
          orderBy: { createdAt: 'desc' },
          include: {
            author: { select: { id: true, name: true, avatar: true } },
          },
        },
      },
    });

    if (!post || !post.published) {
      return notFoundResponse('Blog post');
    }

    return successResponse(post, 'Blog post retrieved successfully');
  });

const updatePostSchema = z.object({
  title: z.string().min(1).max(300).optional(),
  content: z.string().optional(),
  excerpt: z.string().max(500).optional(),
  coverImage: z.string().optional(),
  published: z.boolean().optional(),
  categoryId: z.string().uuid().nullable().optional(),
});

export const PUT = (
  request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
    if (!post) return notFoundResponse('Blog post');

    const body = await request.json();
    const result = updatePostSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const updated = await prisma.blogPost.update({
      where: { slug: params.slug },
      data: result.data,
    });

    return successResponse(updated, 'Blog post updated');
  });

export const DELETE = (
  request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const post = await prisma.blogPost.findUnique({ where: { slug: params.slug } });
    if (!post) return notFoundResponse('Blog post');

    await prisma.blogPost.delete({ where: { slug: params.slug } });
    return successResponse(null, 'Blog post deleted');
  });

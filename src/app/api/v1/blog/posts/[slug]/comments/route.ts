import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { createCommentSchema } from '@/lib/validation/blog';

export const POST = (
  request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { slug } = params;

    const post = await prisma.blogPost.findUnique({
      where: { slug },
      select: { id: true, published: true },
    });

    if (!post || !post.published) {
      return notFoundResponse('Blog post');
    }

    const body = await request.json();
    const result = createCommentSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const comment = await prisma.comment.create({
      data: {
        content: result.data.content,
        authorId: authUser.id,
        postId: post.id,
      },
      include: {
        author: { select: { id: true, name: true, avatar: true } },
      },
    });

    return successResponse(comment, 'Comment added successfully', HttpStatusCode.CREATED);
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import { successResponse, notFoundResponse, withErrorHandler } from '@/lib/api-response';

export const DELETE = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const existing = await prisma.comment.findUnique({ where: { id: params.id } });
    if (!existing) return notFoundResponse('Comment');

    await prisma.comment.delete({ where: { id: params.id } });
    return successResponse(null, 'Comment deleted');
  });

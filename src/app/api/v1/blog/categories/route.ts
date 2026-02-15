import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, withErrorHandler } from '@/lib/api-response';

export const GET = (_request: NextRequest) =>
  withErrorHandler(async () => {
    const categories = await prisma.blogCategory.findMany({
      orderBy: { name: 'asc' },
      include: { _count: { select: { posts: true } } },
    });

    return successResponse(categories, 'Blog categories retrieved successfully');
  });

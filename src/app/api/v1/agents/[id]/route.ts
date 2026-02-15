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

    const agent = await prisma.agent.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true, name: true, avatar: true, bio: true,
            phone: true, socialLinks: true, city: true, country: true,
          },
        },
        agency: { select: { id: true, name: true, slug: true, logo: true } },
        properties: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            images: { orderBy: { order: 'asc' }, take: 1 },
            category: true,
          },
        },
      },
    });

    if (!agent) {
      return notFoundResponse('Agent');
    }

    return successResponse(agent, 'Agent retrieved successfully');
  });

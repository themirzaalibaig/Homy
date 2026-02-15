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

    const agency = await prisma.agency.findUnique({
      where: { id },
      include: {
        agents: {
          include: {
            user: { select: { id: true, name: true, avatar: true, phone: true } },
            _count: { select: { properties: true } },
          },
        },
        reviews: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
        _count: { select: { agents: true, reviews: true } },
      },
    });

    if (!agency) {
      return notFoundResponse('Agency');
    }

    return successResponse(agency, 'Agency retrieved successfully');
  });

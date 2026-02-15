import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, requireAuth } from '@/lib/auth';
import {
  successResponse,
  paginatedResponse,
  unauthorizedResponse,
  validationErrorResponse,
  withErrorHandler,
  buildPaginationMeta,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { createScheduleSchema } from '@/lib/validation/schedule';
import { paginationSchema } from '@/lib/validation/common';

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const body = await request.json();
    const result = createScheduleSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    // Auth optional for guests
    const authUser = await getAuthUser(request);

    const schedule = await prisma.schedule.create({
      data: {
        ...result.data,
        date: new Date(result.data.date),
        userId: authUser?.id || null,
      },
      include: {
        property: { select: { id: true, title: true, slug: true } },
      },
    });

    return successResponse(schedule, 'Viewing scheduled successfully', HttpStatusCode.CREATED);
  });

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const { page, limit } = paginationSchema.parse(searchParams);

    // Get schedules for user's own properties
    const [schedules, totalItems] = await Promise.all([
      prisma.schedule.findMany({
        where: { property: { userId: authUser.id } },
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { date: 'desc' },
        include: {
          property: { select: { id: true, title: true, slug: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.schedule.count({ where: { property: { userId: authUser.id } } }),
    ]);

    return paginatedResponse(
      schedules,
      buildPaginationMeta(page, limit, totalItems),
      'Schedules retrieved successfully'
    );
  });

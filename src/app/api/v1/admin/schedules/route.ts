import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  paginatedResponse,
  withErrorHandler,
  buildPaginationMeta,
} from '@/lib/api-response';
import { Prisma } from '@prisma/client';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const { searchParams } = request.nextUrl;
    const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
    const limit = Math.min(50, parseInt(searchParams.get('limit') ?? '20'));
    const propertyId = searchParams.get('propertyId');
    const dateStr = searchParams.get('date');

    const where: Prisma.ScheduleWhereInput = {};
    if (propertyId) where.propertyId = propertyId;
    if (dateStr) {
      const date = new Date(dateStr);
      const nextDay = new Date(date);
      nextDay.setDate(nextDay.getDate() + 1);
      where.date = { gte: date, lt: nextDay };
    }

    const [schedules, totalItems] = await Promise.all([
      prisma.schedule.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { date: 'asc' },
        include: {
          property: { select: { id: true, title: true, slug: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.schedule.count({ where }),
    ]);

    return paginatedResponse(
      schedules,
      buildPaginationMeta(page, limit, totalItems),
      'Schedules retrieved'
    );
  });

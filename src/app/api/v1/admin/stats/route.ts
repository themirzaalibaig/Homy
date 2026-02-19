import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import { successResponse, withErrorHandler } from '@/lib/api-response';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalUsers,
      totalProperties,
      totalAgencies,
      newUsersThisMonth,
      totalSchedules,
      totalSubscriptions,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.property.count(),
      prisma.agency.count(),
      prisma.user.count({ where: { createdAt: { gte: startOfMonth } } }),
      prisma.schedule.count(),
      prisma.subscription.count({ where: { status: 'active' } }),
    ]);

    return successResponse(
      {
        totalUsers,
        totalProperties,
        totalAgencies,
        newUsersThisMonth,
        totalSchedules,
        totalSubscriptions,
      },
      'Admin stats retrieved'
    );
  });

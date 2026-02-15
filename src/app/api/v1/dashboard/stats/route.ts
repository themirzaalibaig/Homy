import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  unauthorizedResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const userId = authUser.id;

    const [
      totalProperties,
      totalViews,
      totalFavorites,
      totalMessages,
      unreadMessages,
      recentViews,
    ] = await Promise.all([
      prisma.property.count({ where: { userId } }),
      prisma.propertyView.count({
        where: { property: { userId } },
      }),
      prisma.favorite.count({
        where: { property: { userId } },
      }),
      prisma.message.count({ where: { receiverId: userId } }),
      prisma.message.count({ where: { receiverId: userId, isRead: false } }),
      prisma.$queryRaw<Array<{ date: string; count: bigint }>>`
        SELECT DATE("viewedAt") as date, COUNT(*) as count
        FROM "PropertyView" pv
        JOIN "Property" p ON pv."propertyId" = p.id
        WHERE p."userId" = ${userId}
        AND pv."viewedAt" >= NOW() - INTERVAL '30 days'
        GROUP BY DATE("viewedAt")
        ORDER BY date DESC
        LIMIT 30
      `,
    ]);

    const stats = {
      totalProperties,
      totalViews,
      totalFavorites,
      totalMessages,
      unreadMessages,
      recentViews: recentViews.map((rv) => ({
        date: rv.date,
        count: Number(rv.count),
      })),
    };

    return successResponse(stats, 'Dashboard stats retrieved');
  });

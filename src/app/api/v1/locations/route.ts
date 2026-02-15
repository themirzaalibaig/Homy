import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, withErrorHandler } from '@/lib/api-response';

export const GET = (_request: NextRequest) =>
  withErrorHandler(async () => {
    const [cities, countries] = await Promise.all([
      prisma.property.findMany({
        select: { city: true, state: true, country: true },
        distinct: ['city'],
        orderBy: { city: 'asc' },
      }),
      prisma.property.findMany({
        select: { country: true },
        distinct: ['country'],
        orderBy: { country: 'asc' },
      }),
    ]);

    const locations = {
      cities: cities.map((c) => ({
        city: c.city,
        state: c.state,
        country: c.country,
      })),
      countries: countries.map((c) => c.country),
    };

    return successResponse(locations, 'Locations retrieved successfully');
  });

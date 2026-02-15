import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, withErrorHandler } from '@/lib/api-response';

export const GET = (_request: NextRequest) =>
  withErrorHandler(async () => {
    const amenities = await prisma.amenity.findMany({
      orderBy: { name: 'asc' },
    });

    return successResponse(amenities, 'Amenities retrieved successfully');
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import {
  successResponse,
  notFoundResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const GET = (
  request: NextRequest,
  { params }: { params: { slug: string } }
) =>
  withErrorHandler(async () => {
    const { slug } = params;

    const property = await prisma.property.findUnique({
      where: { slug },
      include: {
        images: { orderBy: { order: 'asc' } },
        floorPlans: true,
        nearbyPlaces: true,
        amenities: { include: { amenity: true } },
        category: true,
        user: { select: { id: true, name: true, avatar: true, phone: true } },
        agent: {
          include: {
            user: { select: { id: true, name: true, avatar: true, phone: true } },
            agency: { select: { id: true, name: true, slug: true, logo: true } },
          },
        },
        propertyReviews: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            user: { select: { id: true, name: true, avatar: true } },
          },
        },
        _count: { select: { propertyReviews: true, favorites: true } },
      },
    });

    if (!property) {
      return notFoundResponse('Property');
    }

    // Track view
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    await prisma.$transaction([
      prisma.propertyView.create({
        data: { propertyId: property.id, ipAddress: ip.substring(0, 45) },
      }),
      prisma.property.update({
        where: { id: property.id },
        data: { viewCount: { increment: 1 } },
      }),
    ]);

    return successResponse(property, 'Property retrieved successfully');
  });

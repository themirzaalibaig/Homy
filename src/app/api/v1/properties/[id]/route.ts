import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { updatePropertySchema } from '@/lib/validation/property';

export const GET = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;

    const property = await prisma.property.findUnique({
      where: { id },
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
      },
    });

    if (!property) {
      return notFoundResponse('Property');
    }

    // Track view
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    await prisma.$transaction([
      prisma.propertyView.create({
        data: { propertyId: id, ipAddress: ip.substring(0, 45) },
      }),
      prisma.property.update({
        where: { id },
        data: { viewCount: { increment: 1 } },
      }),
    ]);

    return successResponse(property, 'Property retrieved successfully');
  });

export const PUT = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;

    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const existing = await prisma.property.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existing) {
      return notFoundResponse('Property');
    }

    if (existing.userId !== authUser.id) {
      return forbiddenResponse('You can only update your own properties');
    }

    const body = await request.json();
    const result = updatePropertySchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { amenityIds, images, floorPlans, nearbyPlaces, ...propertyData } = result.data;

    const property = await prisma.$transaction(async (tx) => {
      if (amenityIds) {
        await tx.propertyAmenity.deleteMany({ where: { propertyId: id } });
        if (amenityIds.length > 0) {
          await tx.propertyAmenity.createMany({
            data: amenityIds.map((amenityId) => ({ propertyId: id, amenityId })),
          });
        }
      }

      if (images) {
        await tx.propertyImage.deleteMany({ where: { propertyId: id } });
        if (images.length > 0) {
          await tx.propertyImage.createMany({
            data: images.map((img) => ({ ...img, propertyId: id })),
          });
        }
      }

      if (floorPlans) {
        await tx.floorPlan.deleteMany({ where: { propertyId: id } });
        if (floorPlans.length > 0) {
          await tx.floorPlan.createMany({
            data: floorPlans.map((fp) => ({ ...fp, propertyId: id })),
          });
        }
      }

      if (nearbyPlaces) {
        await tx.nearbyPlace.deleteMany({ where: { propertyId: id } });
        if (nearbyPlaces.length > 0) {
          await tx.nearbyPlace.createMany({
            data: nearbyPlaces.map((np) => ({ ...np, propertyId: id })),
          });
        }
      }

      return tx.property.update({
        where: { id },
        data: propertyData,
        include: {
          images: { orderBy: { order: 'asc' } },
          floorPlans: true,
          nearbyPlaces: true,
          amenities: { include: { amenity: true } },
          category: true,
        },
      });
    });

    return successResponse(property, 'Property updated successfully');
  });

export const DELETE = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { id } = params;

    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const existing = await prisma.property.findUnique({
      where: { id },
      select: { userId: true },
    });

    if (!existing) {
      return notFoundResponse('Property');
    }

    if (existing.userId !== authUser.id) {
      return forbiddenResponse('You can only delete your own properties');
    }

    await prisma.property.delete({ where: { id } });

    return successResponse(null, 'Property deleted successfully');
  });

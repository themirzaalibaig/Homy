import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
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
import { propertyQuerySchema, createPropertySchema } from '@/lib/validation/property';
import { generateSlug } from '@/lib/validation/common';
import { Prisma } from '@prisma/client';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const result = propertyQuerySchema.safeParse(searchParams);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const {
      page, limit, status, categoryId, city,
      minPrice, maxPrice, bedrooms, bathrooms,
      amenities, search, sort, featured,
      userId, type, minSqft, maxSqft,
    } = result.data;

    const where: Prisma.PropertyWhereInput = {};

    if (status) where.status = status;
    if (categoryId) where.categoryId = categoryId;
    if (city) where.city = { contains: city, mode: 'insensitive' };
    if (featured) where.featured = true;
    if (userId) where.userId = userId;
    if (type) where.type = { contains: type, mode: 'insensitive' };
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = minPrice;
      if (maxPrice) where.price.lte = maxPrice;
    }
    if (minSqft || maxSqft) {
      where.sqft = {};
      if (minSqft) where.sqft.gte = minSqft;
      if (maxSqft) where.sqft.lte = maxSqft;
    }
    if (bedrooms) where.bedrooms = { gte: bedrooms };
    if (bathrooms) where.bathrooms = { gte: bathrooms };
    if (amenities) {
      const amenityIds = amenities.split(',').map((id) => id.trim());
      where.amenities = { some: { amenityId: { in: amenityIds } } };
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { address: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.PropertyOrderByWithRelationInput =
      sort === 'price_asc' ? { price: 'asc' }
      : sort === 'price_desc' ? { price: 'desc' }
      : sort === 'popular' ? { viewCount: 'desc' }
      : { createdAt: 'desc' };

    const [properties, totalItems] = await Promise.all([
      prisma.property.findMany({
        where,
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          images: { orderBy: { order: 'asc' }, take: 3 },
          category: true,
          user: { select: { id: true, name: true, avatar: true } },
        },
      }),
      prisma.property.count({ where }),
    ]);

    return paginatedResponse(
      properties,
      buildPaginationMeta(page, limit, totalItems),
      'Properties retrieved successfully'
    );
  });

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const result = createPropertySchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { amenityIds, images, floorPlans, nearbyPlaces, ...propertyData } = result.data;
    const slug = generateSlug(propertyData.title) + '-' + Date.now();

    const property = await prisma.property.create({
      data: {
        ...propertyData,
        slug,
        userId: authUser.id,
        images: images?.length ? { createMany: { data: images } } : undefined,
        floorPlans: floorPlans?.length ? { createMany: { data: floorPlans } } : undefined,
        nearbyPlaces: nearbyPlaces?.length ? { createMany: { data: nearbyPlaces } } : undefined,
        amenities: amenityIds?.length
          ? { createMany: { data: amenityIds.map((amenityId) => ({ amenityId })) } }
          : undefined,
      },
      include: {
        images: true,
        floorPlans: true,
        nearbyPlaces: true,
        amenities: { include: { amenity: true } },
        category: true,
      },
    });

    return successResponse(property, 'Property created successfully', HttpStatusCode.CREATED);
  });

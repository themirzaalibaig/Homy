import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  successResponse,
  validationErrorResponse,
  withErrorHandler,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { z } from 'zod';

export const GET = (_request: NextRequest) =>
  withErrorHandler(async () => {
    const amenities = await prisma.amenity.findMany({
      orderBy: { name: 'asc' },
    });

    return successResponse(amenities, 'Amenities retrieved successfully');
  });

const createAmenitySchema = z.object({
  name: z.string().min(1).max(100),
  icon: z.string().optional(),
});

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const body = await request.json();
    const result = createAmenitySchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const amenity = await prisma.amenity.create({ data: result.data });
    return successResponse(amenity, 'Amenity created', HttpStatusCode.CREATED);
  });

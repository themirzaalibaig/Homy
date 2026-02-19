import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import {
  successResponse,
  notFoundResponse,
  validationErrorResponse,
  withErrorHandler,
} from '@/lib/api-response';
import { z } from 'zod';

const updateAmenitySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  icon: z.string().optional(),
});

export const PUT = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const existing = await prisma.amenity.findUnique({ where: { id: params.id } });
    if (!existing) return notFoundResponse('Amenity');

    const body = await request.json();
    const result = updateAmenitySchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const updated = await prisma.amenity.update({ where: { id: params.id }, data: result.data });
    return successResponse(updated, 'Amenity updated');
  });

export const DELETE = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const existing = await prisma.amenity.findUnique({ where: { id: params.id } });
    if (!existing) return notFoundResponse('Amenity');

    await prisma.amenity.delete({ where: { id: params.id } });
    return successResponse(null, 'Amenity deleted');
  });

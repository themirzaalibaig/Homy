import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth-admin';
import { successResponse, notFoundResponse, withErrorHandler } from '@/lib/api-response';

export const PATCH = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const body = await request.json();
    const { featured } = body;

    const existing = await prisma.property.findUnique({ where: { id: params.id } });
    if (!existing) return notFoundResponse('Property');

    const property = await prisma.property.update({
      where: { id: params.id },
      data: { featured: featured ?? existing.featured },
    });

    return successResponse(property, 'Property updated');
  });

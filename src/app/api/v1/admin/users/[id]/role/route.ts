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

const updateRoleSchema = z.object({
  role: z.enum(['USER', 'AGENT', 'ADMIN']),
});

export const PATCH = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const body = await request.json();
    const result = updateRoleSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const existing = await prisma.user.findUnique({ where: { id: params.id } });
    if (!existing) return notFoundResponse('User');

    const updated = await prisma.user.update({
      where: { id: params.id },
      data: { role: result.data.role },
      select: { id: true, name: true, email: true, role: true },
    });

    return successResponse(updated, 'User role updated');
  });

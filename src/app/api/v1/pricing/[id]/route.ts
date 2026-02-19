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

const updatePlanSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  price: z.number().min(0).optional(),
  description: z.string().optional(),
  features: z.array(z.string()).optional(),
  isActive: z.boolean().optional(),
});

export const PUT = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const { user, error } = await requireAdmin(request);
    if (error) return error;

    const existing = await prisma.pricingPlan.findUnique({ where: { id: params.id } });
    if (!existing) return notFoundResponse('Pricing plan');

    const body = await request.json();
    const result = updatePlanSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(result.error.issues.map((e) => ({ field: String(e.path[0]), message: e.message })));
    }

    const updated = await prisma.pricingPlan.update({
      where: { id: params.id },
      data: result.data,
    });

    return successResponse(updated, 'Pricing plan updated');
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { z } from 'zod';

const createSubscriptionSchema = z.object({
  pricingPlanId: z.string().uuid(),
});

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: authUser.id },
      include: {
        pricingPlan: true,
      },
    });

    if (!subscription) {
      return successResponse(null, 'No active subscription');
    }

    return successResponse(subscription, 'Subscription retrieved successfully');
  });

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const result = createSubscriptionSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { pricingPlanId } = result.data;

    const plan = await prisma.pricingPlan.findUnique({
      where: { id: pricingPlanId },
    });

    if (!plan || !plan.isActive) {
      return notFoundResponse('Pricing plan');
    }

    // Upsert subscription (upgrade/downgrade)
    const subscription = await prisma.subscription.upsert({
      where: { userId: authUser.id },
      update: {
        pricingPlanId,
        status: 'active',
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        cancelledAt: null,
      },
      create: {
        userId: authUser.id,
        pricingPlanId,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
      include: { pricingPlan: true },
    });

    return successResponse(subscription, 'Subscription updated successfully', HttpStatusCode.CREATED);
  });

export const DELETE = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const subscription = await prisma.subscription.findUnique({
      where: { userId: authUser.id },
    });

    if (!subscription) {
      return notFoundResponse('Subscription');
    }

    await prisma.subscription.update({
      where: { userId: authUser.id },
      data: {
        status: 'cancelled',
        cancelledAt: new Date(),
      },
    });

    return successResponse(null, 'Subscription cancelled successfully');
  });

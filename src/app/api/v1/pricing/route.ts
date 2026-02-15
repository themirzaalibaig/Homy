import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { successResponse, withErrorHandler } from '@/lib/api-response';

export const GET = (_request: NextRequest) =>
  withErrorHandler(async () => {
    const plans = await prisma.pricingPlan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });

    return successResponse(plans, 'Pricing plans retrieved successfully');
  });

import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken, generateToken } from '@/lib/auth';
import {
  successResponse,
  unauthorizedResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authHeader = request.headers.get('authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return unauthorizedResponse('No token provided');
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    if (!payload) {
      return unauthorizedResponse('Invalid or expired token');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true },
    });

    if (!user) {
      return unauthorizedResponse('User not found');
    }

    const newToken = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return successResponse(
      { token: newToken },
      'Token refreshed successfully'
    );
  });

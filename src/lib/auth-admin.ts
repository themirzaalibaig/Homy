import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { forbiddenResponse, unauthorizedResponse } from '@/lib/api-response';
import { NextResponse } from 'next/server';

export const requireAdmin = async (request: NextRequest) => {
  const user = await requireAuth(request);
  if (!user) {
    return { user: null, error: unauthorizedResponse() as NextResponse };
  }
  if (user.role !== 'ADMIN') {
    return { user: null, error: forbiddenResponse('Admin access required') as NextResponse };
  }
  return { user, error: null };
};

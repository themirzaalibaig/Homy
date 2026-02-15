import { NextRequest } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { generateUploadSignature } from '@/lib/cloudinary';
import {
  successResponse,
  unauthorizedResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const folder = body.folder || 'properties';
    const resourceType = body.resourceType || 'image';

    const signatureData = generateUploadSignature(folder, resourceType);

    return successResponse(signatureData, 'Upload signature generated');
  });

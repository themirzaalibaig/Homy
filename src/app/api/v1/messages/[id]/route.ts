import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  successResponse,
  notFoundResponse,
  unauthorizedResponse,
  forbiddenResponse,
  withErrorHandler,
} from '@/lib/api-response';

export const GET = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { id } = params;

    const message = await prisma.message.findUnique({
      where: { id },
      include: {
        sender: { select: { id: true, name: true, avatar: true, email: true } },
        receiver: { select: { id: true, name: true, avatar: true, email: true } },
        property: { select: { id: true, title: true, slug: true } },
      },
    });

    if (!message) {
      return notFoundResponse('Message');
    }

    if (message.senderId !== authUser.id && message.receiverId !== authUser.id) {
      return forbiddenResponse('You can only view your own messages');
    }

    // Auto-mark as read if receiver opens it
    if (message.receiverId === authUser.id && !message.isRead) {
      await prisma.message.update({
        where: { id },
        data: { isRead: true },
      });
    }

    return successResponse(message, 'Message retrieved successfully');
  });

export const PATCH = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { id } = params;

    const message = await prisma.message.findUnique({
      where: { id },
      select: { senderId: true, receiverId: true },
    });

    if (!message) {
      return notFoundResponse('Message');
    }

    if (message.senderId !== authUser.id && message.receiverId !== authUser.id) {
      return forbiddenResponse('You can only update your own messages');
    }

    const body = await request.json();
    const updateData: { isRead?: boolean; isImportant?: boolean } = {};

    if (typeof body.isRead === 'boolean') updateData.isRead = body.isRead;
    if (typeof body.isImportant === 'boolean') updateData.isImportant = body.isImportant;

    const updated = await prisma.message.update({
      where: { id },
      data: updateData,
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
      },
    });

    return successResponse(updated, 'Message updated successfully');
  });

export const DELETE = (
  request: NextRequest,
  { params }: { params: { id: string } }
) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const { id } = params;

    const message = await prisma.message.findUnique({
      where: { id },
      select: { senderId: true, receiverId: true },
    });

    if (!message) {
      return notFoundResponse('Message');
    }

    if (message.senderId !== authUser.id && message.receiverId !== authUser.id) {
      return forbiddenResponse('You can only delete your own messages');
    }

    // Soft delete
    await prisma.message.update({
      where: { id },
      data: { isDeleted: true },
    });

    return successResponse(null, 'Message deleted successfully');
  });

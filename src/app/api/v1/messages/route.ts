import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import {
  paginatedResponse,
  unauthorizedResponse,
  validationErrorResponse,
  successResponse,
  notFoundResponse,
  withErrorHandler,
  buildPaginationMeta,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { messageQuerySchema, createMessageSchema } from '@/lib/validation/message';

export const GET = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const searchParams = Object.fromEntries(request.nextUrl.searchParams);
    const result = messageQuerySchema.safeParse(searchParams);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { page, limit, folder } = result.data;

    // Build where clause based on folder
    const where: Record<string, unknown> = {};

    switch (folder) {
      case 'sent':
        where.senderId = authUser.id;
        where.isDeleted = false;
        break;
      case 'inbox':
        where.receiverId = authUser.id;
        where.isDeleted = false;
        break;
      case 'read':
        where.receiverId = authUser.id;
        where.isRead = true;
        where.isDeleted = false;
        break;
      case 'unread':
        where.receiverId = authUser.id;
        where.isRead = false;
        where.isDeleted = false;
        break;
      case 'important':
        where.OR = [
          { receiverId: authUser.id, isImportant: true },
          { senderId: authUser.id, isImportant: true },
        ];
        where.isDeleted = false;
        break;
      case 'trash':
        where.OR = [
          { receiverId: authUser.id },
          { senderId: authUser.id },
        ];
        where.isDeleted = true;
        break;
      default: // 'all'
        where.OR = [
          { receiverId: authUser.id },
          { senderId: authUser.id },
        ];
        where.isDeleted = false;
        break;
    }

    const [messages, totalItems] = await Promise.all([
      prisma.message.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          sender: { select: { id: true, name: true, avatar: true } },
          receiver: { select: { id: true, name: true, avatar: true } },
          property: { select: { id: true, title: true, slug: true } },
        },
      }),
      prisma.message.count({ where }),
    ]);

    return paginatedResponse(
      messages,
      buildPaginationMeta(page, limit, totalItems),
      'Messages retrieved successfully'
    );
  });

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const authUser = await requireAuth(request);
    if (!authUser) {
      return unauthorizedResponse();
    }

    const body = await request.json();
    const result = createMessageSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { receiverId } = result.data;

    const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
    if (!receiver) {
      return notFoundResponse('Receiver');
    }

    const message = await prisma.message.create({
      data: {
        ...result.data,
        senderId: authUser.id,
      },
      include: {
        sender: { select: { id: true, name: true, avatar: true } },
        receiver: { select: { id: true, name: true, avatar: true } },
        property: { select: { id: true, title: true } },
      },
    });

    return successResponse(message, 'Message sent successfully', HttpStatusCode.CREATED);
  });

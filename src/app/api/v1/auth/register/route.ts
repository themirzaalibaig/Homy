import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateToken, hashPassword } from '@/lib/auth';
import {
  successResponse,
  conflictResponse,
  validationErrorResponse,
  withErrorHandler,
  parseZodError,
} from '@/lib/api-response';
import { HttpStatusCode } from '@/types/api';
import { registerSchema } from '@/lib/validation/auth';

export const POST = (request: NextRequest) =>
  withErrorHandler(async () => {
    const body = await request.json();

    const result = registerSchema.safeParse(body);
    if (!result.success) {
      return validationErrorResponse(parseZodError(result.error));
    }

    const { name, email, password } = result.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return conflictResponse('A user with this email already exists');
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return successResponse(
      { token, user },
      'Registration successful',
      HttpStatusCode.CREATED
    );
  });

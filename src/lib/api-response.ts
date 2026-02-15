import { NextResponse } from 'next/server';
import type {
  ApiResponse,
  ValidationError,
  PaginationMeta,
  ResponseMeta,
} from '@/types/api';
import { HttpStatusCode, ApiErrorCode } from '@/types/api';

export const successResponse = <T>(
  data: T,
  message: string = 'Success',
  status: number = HttpStatusCode.OK,
  meta?: ResponseMeta
): NextResponse<ApiResponse<T>> => {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      meta,
      timestamp: new Date().toISOString(),
    },
    { status }
  );
};

export const errorResponse = (
  message: string,
  status: number = HttpStatusCode.INTERNAL_SERVER_ERROR,
  errors: ValidationError[] = [],
  code: ApiErrorCode = ApiErrorCode.INTERNAL_ERROR
): NextResponse<ApiResponse<null>> => {
  return NextResponse.json(
    {
      success: false,
      message,
      data: null,
      errors: errors.length > 0 ? errors : [{ field: 'general', message, code }],
      timestamp: new Date().toISOString(),
    },
    { status }
  );
};

export const validationErrorResponse = (
  errors: ValidationError[]
): NextResponse<ApiResponse<null>> => {
  return errorResponse(
    'Validation failed',
    HttpStatusCode.UNPROCESSABLE_ENTITY,
    errors,
    ApiErrorCode.VALIDATION_ERROR
  );
};

export const paginatedResponse = <T>(
  data: T[],
  pagination: PaginationMeta,
  message: string = 'Success'
): NextResponse<ApiResponse<T[]>> => {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      meta: { pagination },
      timestamp: new Date().toISOString(),
    },
    { status: HttpStatusCode.OK }
  );
};

export const notFoundResponse = (
  resource: string = 'Resource'
): NextResponse<ApiResponse<null>> => {
  return errorResponse(
    `${resource} not found`,
    HttpStatusCode.NOT_FOUND,
    [],
    ApiErrorCode.NOT_FOUND_ERROR
  );
};

export const unauthorizedResponse = (
  message: string = 'Authentication required'
): NextResponse<ApiResponse<null>> => {
  return errorResponse(
    message,
    HttpStatusCode.UNAUTHORIZED,
    [],
    ApiErrorCode.AUTHENTICATION_ERROR
  );
};

export const forbiddenResponse = (
  message: string = 'Access denied'
): NextResponse<ApiResponse<null>> => {
  return errorResponse(
    message,
    HttpStatusCode.FORBIDDEN,
    [],
    ApiErrorCode.AUTHORIZATION_ERROR
  );
};

export const conflictResponse = (
  message: string = 'Resource already exists'
): NextResponse<ApiResponse<null>> => {
  return errorResponse(
    message,
    HttpStatusCode.CONFLICT,
    [],
    ApiErrorCode.DUPLICATE_ERROR
  );
};

export const buildPaginationMeta = (
  page: number,
  limit: number,
  totalItems: number
): PaginationMeta => {
  const totalPages = Math.ceil(totalItems / limit);
  return {
    currentPage: page,
    totalPages,
    totalItems,
    itemsPerPage: limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
    nextPage: page < totalPages ? page + 1 : null,
    prevPage: page > 1 ? page - 1 : null,
  };
};

export const withErrorHandler = async (
  handler: () => Promise<NextResponse>
): Promise<NextResponse> => {
  try {
    return await handler();
  } catch (error) {
    console.error('API Error:', error);
    return errorResponse(
      'Internal server error',
      HttpStatusCode.INTERNAL_SERVER_ERROR,
      [],
      ApiErrorCode.INTERNAL_ERROR
    );
  }
};

export const parseZodError = (error: unknown): ValidationError[] => {
  if (
    error &&
    typeof error === 'object' &&
    'issues' in error &&
    Array.isArray((error as { issues: unknown[] }).issues)
  ) {
    return (error as { issues: Array<{ path: (string | number)[]; message: string }> }).issues.map(
      (issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
        code: ApiErrorCode.VALIDATION_ERROR,
      })
    );
  }
  return [{ field: 'general', message: 'Validation failed', code: ApiErrorCode.VALIDATION_ERROR }];
};

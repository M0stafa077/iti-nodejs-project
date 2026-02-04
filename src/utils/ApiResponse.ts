import type { Response } from 'express';
import type { AppErrorDetails } from './AppError';
import type { PaginationMeta } from '../types/index';

interface BaseResponse {
  success: boolean;
  message: string;
  timestamp: string;
}

interface SuccessResponse<T> extends BaseResponse {
  success: true;
  data: T;
}

interface PaginatedResponse<T> extends SuccessResponse<T[]> {
  pagination: PaginationMeta;
}

interface ErrorResponse extends BaseResponse {
  success: false;
  errors: AppErrorDetails[];
}

export class ApiResponse {
  static success<T>(
    res: Response,
    data: T,
    message = 'Success',
    statusCode = 200
  ): Response<SuccessResponse<T>> {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  static successWithPagination<T>(
    res: Response,
    data: T[],
    pagination: PaginationMeta,
    message = 'Success'
  ): Response<PaginatedResponse<T>> {
    return res.status(200).json({
      success: true,
      message,
      data,
      pagination,
      timestamp: new Date().toISOString()
    });
  }

  static created<T>(
    res: Response,
    data: T,
    message = 'Resource created successfully'
  ): Response<SuccessResponse<T>> {
    return res.status(201).json({
      success: true,
      message,
      data,
      timestamp: new Date().toISOString()
    });
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }

  static error(
    res: Response,
    message = 'Internal server error',
    statusCode = 500,
    errors: AppErrorDetails[] | null = null
  ): Response<ErrorResponse> {
    const errorArray = Array.isArray(errors) ? errors : errors ? [errors] : [];

    return res.status(statusCode).json({
      success: false,
      message,
      errors: errorArray,
      timestamp: new Date().toISOString()
    });
  }

  static badRequest(
    res: Response,
    message = 'Bad request',
    errors: AppErrorDetails[] | null = null
  ): Response<ErrorResponse> {
    return this.error(res, message, 400, errors);
  }

  static notFound(
    res: Response,
    message = 'Resource not found'
  ): Response<ErrorResponse> {
    return this.error(res, message, 404);
  }

  static conflict(
    res: Response,
    message = 'Conflict',
    errors: AppErrorDetails[] | null = null
  ): Response<ErrorResponse> {
    return this.error(res, message, 409, errors);
  }

  static validationError(
    res: Response,
    errors: AppErrorDetails[]
  ): Response<ErrorResponse> {
    return this.error(res, 'Validation failed', 422, errors);
  }

  static serverError(
    res: Response,
    message = 'Internal server error'
  ): Response<ErrorResponse> {
    return this.error(res, message, 500);
  }
}

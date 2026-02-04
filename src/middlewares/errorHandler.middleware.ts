import type { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { ApiResponse, AppError } from '../utils/index';

interface MongooseValidationError extends Error {
  name: 'ValidationError';
  errors: Record<string, { path: string; message: string }>;
}

interface MongooseCastError extends Error {
  name: 'CastError';
  path: string;
  value: unknown;
}

interface MongoDuplicateKeyError extends Error {
  code: number;
  keyPattern: Record<string, number>;
}

function isMongooseValidationError(
  error: unknown
): error is MongooseValidationError {
  return error instanceof Error && error.name === 'ValidationError';
}

function isMongooseCastError(error: unknown): error is MongooseCastError {
  return error instanceof Error && error.name === 'CastError';
}

function isMongoDuplicateKeyError(error: unknown): error is MongoDuplicateKeyError {
  return (
    error instanceof Error &&
    'code' in error &&
    (error as MongoDuplicateKeyError).code === 11000
  );
}

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (err instanceof AppError && err.isOperational) {
    ApiResponse.error(res, err.message, err.statusCode, err.errors);
    return;
  }

  if (isMongooseValidationError(err)) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message
    }));
    ApiResponse.validationError(res, errors);
    return;
  }

  if (isMongooseCastError(err)) {
    const errors = [{ message: `Invalid ${err.path}: ${err.value}` }];
    ApiResponse.badRequest(res, `Invalid ${err.path}: ${err.value}`, errors);
    return;
  }

  if (isMongoDuplicateKeyError(err)) {
    const field = Object.keys(err.keyPattern)[0] ?? 'field';
    const errors = [{ message: `${field} already exists`, field }];
    ApiResponse.conflict(res, `${field} already exists`, errors);
    return;
  }

  const statusCode =
    err instanceof Error && 'statusCode' in err
      ? (err as { statusCode: number }).statusCode
      : 500;
  const message = err instanceof Error ? err.message : 'Internal server error';

  if (process.env.NODE_ENV === 'development' && err instanceof Error) {
    console.error('Stack trace:', err.stack);
  }

  ApiResponse.error(res, message, statusCode, []);
};

export const notFoundHandler = (req: Request, res: Response): Response => {
  return ApiResponse.notFound(res, `Route ${req.originalUrl} not found`);
};

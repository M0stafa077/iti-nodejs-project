export interface AppErrorDetails {
  message: string;
  field?: string | undefined;
  key?: string | undefined;
}

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors: AppErrorDetails[];
  public readonly isOperational: boolean;

  constructor(message: string, statusCode = 500, errors: AppErrorDetails[] = []) {
    super(message);
    this.statusCode = statusCode;
    this.errors = Array.isArray(errors) ? errors : [];
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(
    message = 'Bad request',
    errors: AppErrorDetails[] = []
  ): AppError {
    return new AppError(message, 400, errors);
  }

  static notFound(message = 'Resource not found'): AppError {
    return new AppError(message, 404, []);
  }

  static conflict(message = 'Conflict'): AppError {
    return new AppError(message, 409, []);
  }

  static validationError(errors: AppErrorDetails[] = []): AppError {
    return new AppError('Validation failed', 422, errors);
  }

  static serverError(message = 'Internal server error'): AppError {
    return new AppError(message, 500, []);
  }

  static unauthorized(message = 'Unauthorized'): AppError {
    return new AppError(message, 401, []);
  }

  static forbidden(message = 'Forbidden resource'): AppError {
    return new AppError(message, 403, []);
  }

  static tooManyRequests(message = 'Too many requests'): AppError {
    return new AppError(message, 429, []);
  }
}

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

  static badRequest(message?: string): AppError;
  static badRequest(errors?: AppErrorDetails[]): AppError;
  static badRequest(errors?: AppErrorDetails[], message?: string): AppError;
  static badRequest(
    arg1: string | AppErrorDetails[] = 'Bad request',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Bad request';
      return new AppError(message, 400, errors);
    }

    const message = arg1;
    const errors = Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 400, errors);
  }

  static unauthorized(message?: string): AppError;
  static unauthorized(errors?: AppErrorDetails[]): AppError;
  static unauthorized(errors?: AppErrorDetails[], message?: string): AppError;
  static unauthorized(
    arg1: string | AppErrorDetails[] = 'Unauthorized',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Unauthorized';
      return new AppError(message, 401, errors);
    }

    const message = arg1;
    const errors = Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 401, errors);
  }

  static forbidden(message?: string): AppError;
  static forbidden(errors?: AppErrorDetails[]): AppError;
  static forbidden(errors?: AppErrorDetails[], message?: string): AppError;
  static forbidden(
    arg1: string | AppErrorDetails[] = 'Forbidden resource',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Forbidden resource';
      return new AppError(message, 403, errors);
    }

    const message = arg1;
    const errors = Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 403, errors);
  }

  static notFound(message?: string): AppError;
  static notFound(errors?: AppErrorDetails[]): AppError;
  static notFound(errors?: AppErrorDetails[], message?: string): AppError;
  static notFound(
    arg1: string | AppErrorDetails[] = 'Resource not found',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Resource not found';
      return new AppError(message, 404, errors);
    }

    const message = arg1;
    const errors = Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 404, errors);
  }

  static conflict(message?: string): AppError;
  static conflict(errors?: AppErrorDetails[]): AppError;
  static conflict(errors?: AppErrorDetails[], message?: string): AppError;
  static conflict(
    arg1: string | AppErrorDetails[] = 'Conflict',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Conflict';
      return new AppError(message, 409, errors);
    }

    const message = arg1;
    const errors = Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 409, errors);
  }

  static validationError(message?: string): AppError;
  static validationError(errors?: AppErrorDetails[]): AppError;
  static validationError(errors?: AppErrorDetails[], message?: string): AppError;
  static validationError(
    arg1: string | AppErrorDetails[] = 'Validation failed',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Validation failed';
      return new AppError(message, 422, errors);
    }

    const message = typeof arg1 === 'string' ? arg1 : 'Validation failed';
    const errors = Array.isArray(arg1) ? arg1 : Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 422, errors);
  }

  static tooManyRequests(message?: string): AppError;
  static tooManyRequests(errors?: AppErrorDetails[]): AppError;
  static tooManyRequests(errors?: AppErrorDetails[], message?: string): AppError;
  static tooManyRequests(
    arg1: string | AppErrorDetails[] = 'Too many requests',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Too many requests';
      return new AppError(message, 429, errors);
    }

    const message = arg1;
    const errors = Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 429, errors);
  }

  static serverError(message?: string): AppError;
  static serverError(errors?: AppErrorDetails[]): AppError;
  static serverError(errors?: AppErrorDetails[], message?: string): AppError;
  static serverError(
    arg1: string | AppErrorDetails[] = 'Internal server error',
    arg2: AppErrorDetails[] | string = []
  ): AppError {
    if (Array.isArray(arg1)) {
      const errors = arg1;
      const message = typeof arg2 === 'string' ? arg2 : 'Internal server error';
      return new AppError(message, 500, errors);
    }

    const message = arg1;
    const errors = Array.isArray(arg2) ? arg2 : [];
    return new AppError(message, 500, errors);
  }
}

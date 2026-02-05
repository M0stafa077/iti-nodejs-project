import type { Request, Response, NextFunction } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/index';
import type { ValidationSchema, ValidationError } from '../types/index';

export function validateSchema(schema: ValidationSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const errors: ValidationError[] = [];

    for (const key of Object.keys(schema) as Array<keyof ValidationSchema>) {
      const zodSchema = schema[key] as ZodType | undefined;

      if (!zodSchema) {
        continue;
      }

      const requestData = req[key as keyof Request] as unknown;

      if (!requestData) {
        errors.push({ message: `${key} is required`, key, field: key });
        continue;
      }

      const result = zodSchema.safeParse(requestData);

      if (!result.success) {
        const zodError = result.error;
        errors.push(
          ...zodError.issues.map((issue) => ({
            message: issue.message,
            key,
            field: issue.path.join('.') || key
          }))
        );
      }
    }

    if (errors.length > 0) {
      return next(AppError.badRequest(errors, 'Invalid data'));
    }

    next();
  };
}

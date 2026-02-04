import type { Request, Response, NextFunction } from 'express';
import type Joi from 'joi';
import { AppError } from '../utils/index';
import type { ValidationSchema, ValidationError } from '../types/index';

export function validateSchema(schema: ValidationSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const errors: ValidationError[] = [];

    for (const key of Object.keys(schema) as Array<keyof ValidationSchema>) {
      const schemaValidator = schema[key] as Joi.ObjectSchema | undefined;

      if (!schemaValidator) {
        continue;
      }

      const requestData = req[key as keyof Request] as unknown;

      if (!requestData) {
        errors.push({ message: `${key} is required`, key, field: key });
        continue;
      }

      const { error } = schemaValidator.validate(requestData, { abortEarly: false });

      if (error) {
        errors.push(
          ...error.details.map((detail) => ({
            message: detail.message,
            key,
            field: String(detail.path[0] ?? key)
          }))
        );
      }
    }

    if (errors.length > 0) {
      return next(AppError.badRequest('Invalid data', errors));
    }

    next();
  };
}

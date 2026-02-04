import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/index';
import type { UserRole } from '../types/index';

export function authorize(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const user = req.user;

    if (!user) {
      throw AppError.unauthorized('Authentication required');
    }

    if (!roles.includes(user.role)) {
      throw AppError.forbidden('Forbidden resource');
    }

    next();
  };
}

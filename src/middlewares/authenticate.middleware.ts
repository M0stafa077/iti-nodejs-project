import type { Request, Response, NextFunction } from 'express';
import { AppError, verifyAccessToken } from '../utils/index';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    console.log('missing auth header');
    throw AppError.unauthorized('Authentication required');
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    throw AppError.unauthorized('Authentication required');
  }

  try {
    const decoded = await verifyAccessToken(token);
    req.user = {
      userId: decoded.id,
      role: decoded.role
    };
    next();
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw AppError.unauthorized(`${message}. Please login again`);
  }
}

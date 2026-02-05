import rateLimit from 'express-rate-limit';
import { AppError } from '../utils/index';

export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: () => {
    throw AppError.tooManyRequests('Too many requests, please try again later.');
  }
});

export const forgotPasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: () => {
    throw AppError.tooManyRequests(
      'Too many password reset requests. Please try again later.'
    );
  }
});

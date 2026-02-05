import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const mongoIdRegex = /^[a-f0-9]+$/i;

const getUserLikesParamsSchema = z.object({
  userId: z
    .string({ error: 'User ID is required' })
    .length(24, 'User ID must be 24 characters long')
    .regex(mongoIdRegex, 'User ID must be a valid MongoDB ObjectId')
});

const getUserLikesQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  targetType: z.enum(['post', 'comment']).optional()
});

export const getUserLikesSchema: ValidationSchema = {
  params: getUserLikesParamsSchema,
  query: getUserLikesQuerySchema
};

export type GetUserLikesParams = z.infer<typeof getUserLikesParamsSchema>;
export type GetUserLikesQuery = z.infer<typeof getUserLikesQuerySchema>;

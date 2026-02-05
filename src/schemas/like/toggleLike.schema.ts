import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const mongoIdRegex = /^[a-f0-9]+$/i;

const toggleLikeBodySchema = z.object({
  targetType: z.enum(['post', 'comment'], {
    error: 'targetType must be either "post" or "comment"'
  }),
  targetId: z
    .string({ error: 'Target ID is required' })
    .length(24, 'Target ID must be 24 characters long')
    .regex(mongoIdRegex, 'Target ID must be a valid MongoDB ObjectId')
});

export const toggleLikeSchema: ValidationSchema = {
  body: toggleLikeBodySchema
};

export type ToggleLikeInput = z.infer<typeof toggleLikeBodySchema>;

import { z } from 'zod';
import type { ValidationSchema } from '../../types';

const getCommentParamsSchema = z.object({
  id: z
    .string({ error: 'Comment ID is required' })
    .length(24, 'Comment ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'Comment ID must be a valid hex string')
});

export const getCommentSchema: ValidationSchema = {
  params: getCommentParamsSchema
};

export type GetCommentParams = z.infer<typeof getCommentParamsSchema>;

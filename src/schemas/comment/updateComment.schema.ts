import { z } from 'zod';
import type { ValidationSchema } from '../../types';

const updateCommentBodySchema = z.object({
  content: z
    .string({ error: 'Content is required' })
    .min(1, 'Content cannot be empty')
});

const updateCommentParamsSchema = z.object({
  id: z
    .string({ error: 'Comment ID is required' })
    .length(24, 'Comment ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'Comment ID must be a valid hex string')
});

export const updateCommentSchema: ValidationSchema = {
  body: updateCommentBodySchema,
  params: updateCommentParamsSchema
};

export type UpdateCommentInput = z.infer<typeof updateCommentBodySchema>;
export type UpdateCommentParams = z.infer<typeof updateCommentParamsSchema>;

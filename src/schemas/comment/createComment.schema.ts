import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const createCommentBodySchema = z.object({
  content: z
    .string({ error: 'Content is required' })
    .min(1, 'Content cannot be empty'),
  postId: z
    .string({ error: 'Post ID is required' })
    .min(1, 'Post ID cannot be empty'),
  parentCommentId: z.string().optional()
});

export const createCommentSchema: ValidationSchema = {
  body: createCommentBodySchema
};

export type CreateCommentInput = z.infer<typeof createCommentBodySchema>;

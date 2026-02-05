import { z } from 'zod';
import type { ValidationSchema } from '../../types';

const getPostCommentsParamsSchema = z.object({
  postId: z
    .string({ error: 'Post ID is required' })
    .length(24, 'Post ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'Post ID must be a valid hex string')
});

const getPostCommentsQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  parentCommentId: z.string().optional()
});

export const getPostCommentsSchema: ValidationSchema = {
  params: getPostCommentsParamsSchema,
  query: getPostCommentsQuerySchema
};

export type GetPostCommentsParams = z.infer<typeof getPostCommentsParamsSchema>;
export type GetPostCommentsQuery = z.infer<typeof getPostCommentsQuerySchema>;

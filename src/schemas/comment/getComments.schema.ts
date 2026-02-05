import { z } from 'zod';
import type { ValidationSchema } from '../../types';

const getCommentsQuerySchema = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  postId: z.string({ error: 'postId is required' }).min(1, 'postId cannot be empty'),
  parentCommentId: z.string().optional()
});

export const getCommentsSchema: ValidationSchema = {
  query: getCommentsQuerySchema
};

export type GetCommentsQuery = z.infer<typeof getCommentsQuerySchema>;

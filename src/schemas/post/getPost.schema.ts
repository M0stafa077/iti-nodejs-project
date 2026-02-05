import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const getPostParamsSchema = z.object({
  id: z
    .string({ error: 'Post ID is required' })
    .length(24, 'Post ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'Post ID must be a valid hex string')
});

export const getPostSchema: ValidationSchema = {
  params: getPostParamsSchema
};

export type GetPostParams = z.infer<typeof getPostParamsSchema>;

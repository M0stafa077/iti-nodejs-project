import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

export const deletePostImageParamsSchema = z.object({
  id: z
    .string({ error: 'Post ID is required' })
    .length(24, 'Post ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'Post ID must be a valid hex string'),
  imageId: z.string({ error: 'Image ID is required' }).min(1, 'Image ID is required')
});

export const deletePostImageSchema: ValidationSchema = {
  params: deletePostImageParamsSchema
};

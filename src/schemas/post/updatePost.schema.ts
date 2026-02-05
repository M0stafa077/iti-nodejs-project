import { z } from 'zod';
import type { ValidationSchema } from '../../types';

const updatePostBodySchema = z
  .object({
    title: z.string().min(1, 'Title cannot be empty').optional(),
    content: z.string().min(1, 'Content cannot be empty').optional(),
    author: z.string().min(1, 'Author cannot be empty').optional(),
    tags: z.array(z.string()).optional(),
    published: z.boolean().optional(),
    likes: z.number().int().min(0).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  });

const updatePostParamsSchema = z.object({
  id: z
    .string({ error: 'Post ID is required' })
    .length(24, 'Post ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'Post ID must be a valid hex string')
});

export const updatePostSchema: ValidationSchema = {
  body: updatePostBodySchema,
  params: updatePostParamsSchema
};

export type UpdatePostInput = z.infer<typeof updatePostBodySchema>;
export type UpdatePostParams = z.infer<typeof updatePostParamsSchema>;

import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const createPostBodySchema = z.object({
  title: z.string({ error: 'Title is required' }).min(1, 'Title cannot be empty'),
  content: z
    .string({ error: 'Content is required' })
    .min(1, 'Content cannot be empty'),
  author: z.string({ error: 'Author is required' }).min(1, 'Author cannot be empty'),
  tags: z.array(z.string()).default([]),
  published: z.boolean().default(false),
  likes: z.number().int().min(0).default(0),
  userId: z
    .string({ error: 'User ID is required' })
    .length(24, 'User ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'User ID must be a valid hex string')
});

export const createPostSchema: ValidationSchema = {
  body: createPostBodySchema
};

export type CreatePostInput = z.infer<typeof createPostBodySchema>;

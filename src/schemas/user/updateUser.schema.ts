import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const updateUserBodySchema = z
  .object({
    name: z.string().min(1, 'Name cannot be empty').optional(),
    email: z.string().email('Email must be a valid email address').optional(),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters long')
      .optional(),
    role: z
      .enum(['admin', 'user'], { error: 'Role must be either admin or user' })
      .optional(),
    age: z
      .number()
      .int()
      .min(18, 'Age must be at least 18')
      .max(150, 'Age must be at most 150')
      .optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  });

const updateUserParamsSchema = z.object({
  id: z
    .string({ error: 'User ID is required' })
    .length(24, 'User ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'User ID must be a valid hex string')
});

export const updateUserSchema: ValidationSchema = {
  body: updateUserBodySchema,
  params: updateUserParamsSchema
};

export type UpdateUserInput = z.infer<typeof updateUserBodySchema>;
export type UpdateUserParams = z.infer<typeof updateUserParamsSchema>;

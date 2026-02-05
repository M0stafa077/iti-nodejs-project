import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const loginBodySchema = z.object({
  email: z
    .string({ error: 'Email is required' })
    .email('Email must be a valid email address'),
  password: z
    .string({ error: 'Password is required' })
    .min(1, 'Password is required')
});

export const loginSchema: ValidationSchema = {
  body: loginBodySchema
};

export type LoginInput = z.infer<typeof loginBodySchema>;

import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const signupBodySchema = z.object({
  name: z.string({ error: 'Name is required' }).min(1, 'Name cannot be empty'),
  email: z
    .string({ error: 'Email is required' })
    .email('Email must be a valid email address'),
  password: z
    .string({ error: 'Password is required' })
    .min(6, 'Password must be at least 6 characters long'),
  age: z
    .number({ error: 'Age is required' })
    .int()
    .min(18, 'Age must be at least 18')
    .max(150, 'Age must be at most 150')
});

export const signupSchema: ValidationSchema = {
  body: signupBodySchema
};

export type SignupInput = z.infer<typeof signupBodySchema>;

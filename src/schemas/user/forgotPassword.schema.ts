import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const forgotPasswordBodySchema = z.object({
  email: z.email({ message: 'Email must be a valid email address' })
});

export const forgotPasswordSchema: ValidationSchema = {
  body: forgotPasswordBodySchema
};

export type ForgotPasswordInput = z.infer<typeof forgotPasswordBodySchema>;

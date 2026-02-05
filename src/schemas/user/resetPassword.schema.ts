import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const resetPasswordBodySchema = z.object({
  token: z.string({ error: 'Token is required' }).min(1, 'Token is required'),
  newPassword: z
    .string({ error: 'New password is required' })
    .min(6, 'New password must be at least 6 characters long')
});

export const resetPasswordSchema: ValidationSchema = {
  body: resetPasswordBodySchema
};

export type ResetPasswordInput = z.infer<typeof resetPasswordBodySchema>;

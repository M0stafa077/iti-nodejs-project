import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const changePasswordBodySchema = z.object({
  currentPassword: z
    .string({ error: 'Current password is required' })
    .min(1, 'Current password is required'),
  newPassword: z
    .string({ error: 'New password is required' })
    .min(6, 'New password must be at least 6 characters long')
});

export const changePasswordSchema: ValidationSchema = {
  body: changePasswordBodySchema
};

export type ChangePasswordInput = z.infer<typeof changePasswordBodySchema>;

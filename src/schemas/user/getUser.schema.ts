import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const getUserParamsSchema = z.object({
  id: z
    .string({ error: 'User ID is required' })
    .length(24, 'User ID must be 24 characters long')
    .regex(/^[a-f0-9]+$/i, 'User ID must be a valid hex string')
});

export const getUserSchema: ValidationSchema = {
  params: getUserParamsSchema
};

export type GetUserParams = z.infer<typeof getUserParamsSchema>;

import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const donateBodySchema = z.object({
  amount: z
    .number({ error: 'Amount is required' })
    .min(5, 'Amount must be at least 5')
});

export const donateSchema: ValidationSchema = {
  body: donateBodySchema
};

export type DonateInput = z.infer<typeof donateBodySchema>;

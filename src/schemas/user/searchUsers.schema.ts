import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const searchUsersQuerySchema = z
  .object({
    q: z.string().trim().optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    fromDate: z
      .union([
        z.string().datetime({ offset: true }),
        z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        z.literal('')
      ])
      .optional(),
    toDate: z
      .union([
        z.string().datetime({ offset: true }),
        z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        z.literal('')
      ])
      .optional()
  })
  .refine(
    (data) => {
      const hasQuery = data.q !== undefined && data.q.length > 0;
      const hasDateRange =
        (data.fromDate !== undefined && data.fromDate !== '') ||
        (data.toDate !== undefined && data.toDate !== '');
      return hasQuery || hasDateRange;
    },
    { message: 'At least one of q or fromDate/toDate is required', path: ['q'] }
  );

export const searchUsersSchema: ValidationSchema = {
  query: searchUsersQuerySchema
};

export type SearchUsersQuery = z.infer<typeof searchUsersQuerySchema>;

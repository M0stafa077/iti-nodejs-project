import { z } from 'zod';
import type { ValidationSchema } from '../../types/index';

const searchPostsQuerySchema = z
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
      .optional(),
    tags: z.string().trim().optional()
  })
  .refine(
    (data) => {
      const hasQuery = data.q !== undefined && data.q.length > 0;
      const hasDateRange =
        (data.fromDate !== undefined && data.fromDate !== '') ||
        (data.toDate !== undefined && data.toDate !== '');
      const hasTags = data.tags !== undefined && data.tags.length > 0;
      return hasQuery || hasDateRange || hasTags;
    },
    {
      message: 'At least one of q, fromDate/toDate, or tags is required',
      path: ['q']
    }
  );

export const searchPostsSchema: ValidationSchema = {
  query: searchPostsQuerySchema
};

export type SearchPostsQuery = z.infer<typeof searchPostsQuerySchema>;

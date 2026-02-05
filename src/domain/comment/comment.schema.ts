import { z } from 'zod';

export const commentSchema = z.object({
  content: z.string().min(1, 'Content cannot be empty'),
  postId: z.string().min(1, 'Post ID is required'),
  userId: z.string().min(1, 'User ID is required'),
  parentCommentId: z.string().optional(),
  likes: z.number().default(0),
  isEdited: z.boolean().optional(),
  editedAt: z.date().optional()
});

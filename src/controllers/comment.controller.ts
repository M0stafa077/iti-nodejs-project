import type { Response } from 'express';
import { ApiResponse, AppError } from '../utils/index';
import * as commentService from '../services/comment.service';
import type { AuthenticatedRequest } from '../types/index';
import type { CreateCommentInput } from '../schemas/comment';
import type { ICommentWithTimestamps } from '../types/comments';
import { postService, emailService, userService } from '@/services';

export async function createComment(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const { content, postId, parentCommentId } = req.body as CreateCommentInput;
  const userId = req.user.userId;

  const comment = await commentService.createComment(
    { content, postId, parentCommentId },
    userId
  );

  sendCommentNotification(comment, userId, postId, parentCommentId);

  return ApiResponse.created(res, comment, 'Comment created successfully');
}

export async function getCommentsForPost(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const postId = req.params.postId as string;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const parentCommentId = req.query.parentCommentId as string | undefined;
  const userId = req.user.userId;

  const { data, currentPage, totalPages, totalCount } =
    await commentService.getCommentsForPost(
      { postId, page, limit, parentCommentId },
      userId
    );

  const pagination = {
    currentPage,
    totalPages,
    totalCount,
    limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };

  return ApiResponse.successWithPagination(
    res,
    data,
    pagination,
    'Comments retrieved successfully'
  );
}

export async function getAllComments(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const postId = req.query.postId as string;
  const parentCommentId = req.query.parentCommentId as string | undefined;
  const userId = req.user.userId;

  if (!postId) {
    throw AppError.badRequest('postId query parameter is required');
  }

  const { data, currentPage, totalPages, totalCount } =
    await commentService.getCommentsForPost(
      { postId, page, limit, parentCommentId },
      userId
    );

  const pagination = {
    currentPage,
    totalPages,
    totalCount,
    limit,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };

  return ApiResponse.successWithPagination(
    res,
    data,
    pagination,
    'Comments retrieved successfully'
  );
}

export async function getCommentById(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const id = req.params.id as string;
  const userId = req.user.userId;

  const comment = await commentService.getCommentById(id, userId);

  return ApiResponse.success(res, comment, 'Comment retrieved successfully');
}

export async function updateComment(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const id = req.params.id as string;
  const { content } = req.body as { content: string };
  const userId = req.user.userId;

  const comment = await commentService.updateCommentById(id, { content }, userId);

  return ApiResponse.success(res, comment, 'Comment updated successfully');
}

export async function deleteComment(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const id = req.params.id as string;
  const userId = req.user.userId;

  await commentService.deleteCommentById(id, userId);

  return ApiResponse.success(res, null, 'Comment deleted successfully');
}

async function sendCommentNotification(
  comment: ICommentWithTimestamps,
  userId: string,
  postId: string,
  parentCommentId?: string
): Promise<void> {
  try {
    if (parentCommentId) {
      const [user, parentComment] = await Promise.all([
        userService.findById(userId),
        commentService.getCommentById(parentCommentId, userId)
      ]);

      if (!user || !parentComment) {
        console.warn('User or parent comment not found for notification');
        return;
      }

      const parentCommentAuthor = await userService.findById(parentComment.userId);

      if (!parentCommentAuthor) {
        console.warn('Parent comment author not found for notification');
        return;
      }

      if (parentComment.userId === userId) {
        return;
      }

      await emailService.sendReplyNotification(
        {
          email: parentCommentAuthor.email,
          name: parentCommentAuthor.name
        },
        {
          name: user.name,
          email: user.email
        },
        {
          _id: parentComment._id,
          content: parentComment.content
        },
        {
          _id: comment._id.toString(),
          content: comment.content
        }
      );
    } else {
      const [user, { post, author }] = await Promise.all([
        userService.findById(userId),
        postService.getPostById(postId)
      ]);

      if (!user) {
        console.warn('User not found for notification');
        return;
      }

      if (author._id.toString() === userId) {
        return;
      }

      await emailService.sendCommentNotification(
        {
          email: author.email,
          name: author.name
        },
        {
          name: user.name,
          email: user.email
        },
        {
          _id: post._id.toString(),
          title: post.title
        },
        {
          _id: comment._id.toString(),
          content: comment.content
        }
      );
    }
  } catch (error) {
    console.error('Background notification failed:', error);
  }
}

import type { Response } from 'express';
import { ApiResponse } from '../utils/index';
import * as likeService from '../services/like.service';
import type { AuthenticatedRequest } from '../types/index';
import type {
  ToggleLikeInput,
  GetLikesCountQuery,
  CheckLikeQuery,
  GetUserLikesParams,
  GetUserLikesQuery
} from '../schemas/like';

/**
 * Toggle like on a post or comment
 * POST /likes
 */
export async function toggleLike(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const { targetType, targetId } = req.body as ToggleLikeInput;
  const userId = req.user.userId;

  const result = await likeService.toggleLike(userId, targetType, targetId);

  const message = result.liked
    ? 'Like added successfully'
    : 'Like removed successfully';
  return ApiResponse.success(res, result, message);
}

/**
 * Get likes count for a target
 * GET /likes/count
 */
export async function getLikesCount(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const { targetType, targetId } = req.query as unknown as GetLikesCountQuery;

  const count = await likeService.getLikesCount(targetType, targetId);

  return ApiResponse.success(res, { count }, 'Likes count retrieved successfully');
}

/**
 * Check if current user has liked a target
 * GET /likes/check
 */
export async function checkLike(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const { targetType, targetId } = req.query as unknown as CheckLikeQuery;
  const userId = req.user.userId;

  const liked = await likeService.isLikedByUser(userId, targetType, targetId);

  return ApiResponse.success(res, { liked }, 'Like status retrieved successfully');
}

/**
 * Get all likes by a specific user
 * GET /users/:userId/likes
 */
export async function getUserLikes(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const { userId } = req.params as unknown as GetUserLikesParams;
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const targetType = req.query.targetType as GetUserLikesQuery['targetType'];

  const { data, currentPage, totalPages, totalCount } =
    await likeService.getUserLikes(userId, { page, limit, targetType });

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
    'User likes retrieved successfully'
  );
}

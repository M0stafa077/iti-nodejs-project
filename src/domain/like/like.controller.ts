import type { Response } from 'express';
import { ApiResponse } from '@/utils';
import type { AuthenticatedRequest } from '@/types';
import type {
  ToggleLikeInput,
  GetLikesCountQuery,
  CheckLikeQuery,
  GetUserLikesParams,
  GetUserLikesQuery
} from '@/schemas/like';
import { likeService } from './like.service';

export async function toggleLike(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const body = req.body as ToggleLikeInput;
  const { targetType, targetId } = body;
  const userId = req.user.userId;

  const result = await likeService.toggleLike(userId, targetType, targetId);

  const message = result.liked
    ? 'Like added successfully'
    : 'Like removed successfully';
  return ApiResponse.success(res, result, message);
}

export async function getLikesCount(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const query = req.query as unknown as GetLikesCountQuery;
  const { targetType, targetId } = query;

  const count = await likeService.getLikesCount(targetType, targetId);

  return ApiResponse.success(res, { count }, 'Likes count retrieved successfully');
}

export async function checkLike(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const query = req.query as unknown as CheckLikeQuery;
  const { targetType, targetId } = query;
  const userId = req.user.userId;

  const liked = await likeService.isLikedByUser(userId, targetType, targetId);

  return ApiResponse.success(res, { liked }, 'Like status retrieved successfully');
}

export async function getUserLikes(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const params = req.params as unknown as GetUserLikesParams;
  const { userId } = params;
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

export const likeController = {
  toggleLike,
  getLikesCount,
  checkLike,
  getUserLikes
};

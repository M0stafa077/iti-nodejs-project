import { Like, Post, Comment } from '@/models';
import type { ILikeWithTimestamps, LikeTargetType, ToggleLikeResult } from '@/types/likes';
import type { PaginationOptions, PaginatedResult } from '@/types';
import { AppError } from '@/utils';
import type { ObjectId } from 'mongoose';

type LeanLike = ILikeWithTimestamps & { _id: ObjectId };

interface LikeQuery extends PaginationOptions {
  targetType?: LikeTargetType;
}

/**
 * Validate that the target (post or comment) exists
 */
async function validateTarget(
  targetType: LikeTargetType,
  targetId: string
): Promise<void> {
  if (targetType === 'post') {
    const post = await Post.findById(targetId);
    if (!post) {
      throw AppError.notFound([{ message: 'Post not found' }]);
    }
  } else if (targetType === 'comment') {
    const comment = await Comment.findById(targetId);
    if (!comment) {
      throw AppError.notFound([{ message: 'Comment not found' }]);
    }
  }
}

/**
 * Toggle like on a post or comment
 * If like exists, delete it (unlike); if not, create it (like)
 */
export async function toggleLike(
  userId: string,
  targetType: LikeTargetType,
  targetId: string
): Promise<ToggleLikeResult> {
  await validateTarget(targetType, targetId);

  const existingLike = await Like.findOne({ userId, targetType, targetId });

  let liked: boolean;

  if (existingLike) {
    await Like.deleteOne({ _id: existingLike._id });
    liked = false;
  } else {
    const newLike = new Like({ userId, targetType, targetId });
    await newLike.save();
    liked = true;
  }

  const likesCount = await Like.countDocuments({ targetType, targetId });

  return { liked, likesCount };
}

/**
 * Get total likes count for a target
 */
export async function getLikesCount(
  targetType: LikeTargetType,
  targetId: string
): Promise<number> {
  return await Like.countDocuments({ targetType, targetId });
}

/**
 * Check if a user has liked a specific target
 */
export async function isLikedByUser(
  userId: string,
  targetType: LikeTargetType,
  targetId: string
): Promise<boolean> {
  const like = await Like.findOne({ userId, targetType, targetId }).lean();
  return !!like;
}

/**
 * Get all likes by a user with pagination
 */
export async function getUserLikes(
  userId: string,
  query: LikeQuery
): Promise<PaginatedResult<ILikeWithTimestamps>> {
  const {
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
    targetType
  } = query;
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { userId };
  if (targetType) {
    filter.targetType = targetType;
  }

  const [likes, totalCount] = await Promise.all([
    Like.find(filter, { __v: 0 })
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .lean<LeanLike[]>(),
    Like.countDocuments(filter)
  ]);

  return {
    data: likes,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    limit
  };
}

export type { LikeQuery };

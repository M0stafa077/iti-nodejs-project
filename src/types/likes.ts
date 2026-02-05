import type { Types } from 'mongoose';

// Enum for target types
export type LikeTargetType = 'post' | 'comment';

// Base interface for Like
export interface ILike {
  userId: Types.ObjectId | string;
  targetType: LikeTargetType;
  targetId: Types.ObjectId | string;
  createdAt?: Date;
  updatedAt?: Date;
}

// Interface with timestamps (for lean queries)
export interface ILikeWithTimestamps extends ILike {
  _id: Types.ObjectId | string;
  createdAt: Date;
  updatedAt: Date;
}

// Interface for toggle response
export interface ToggleLikeResult {
  liked: boolean;
  likesCount: number;
}

// Interface for like count response
export interface LikesCountResult {
  count: number;
}

// Interface for check like response
export interface CheckLikeResult {
  liked: boolean;
}

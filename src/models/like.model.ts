import mongoose, { Schema, type Model } from 'mongoose';
import type { ILike, LikeTargetType } from '../types/likes';

interface LikeDocument extends ILike {
  __v?: number;
}

const likeSchema = new Schema<ILike>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    targetType: {
      type: String,
      enum: ['post', 'comment'] as LikeTargetType[],
      required: true
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Partial<LikeDocument>) {
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      transform(_doc, ret: Partial<LikeDocument>) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Compound unique index: one user can only like a target once
likeSchema.index({ userId: 1, targetType: 1, targetId: 1 }, { unique: true });

// Performance indexes for common queries
likeSchema.index({ targetType: 1, targetId: 1 }); // For counting likes on a target
likeSchema.index({ userId: 1, createdAt: -1 }); // For getting user's likes with pagination

export const Like: Model<ILike> = mongoose.model<ILike>('Like', likeSchema);

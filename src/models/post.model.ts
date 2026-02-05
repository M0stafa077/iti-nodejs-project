import mongoose, { Schema, type Model } from 'mongoose';
import type { IPost } from '../types/index';

interface PostDocument extends IPost {
  __v?: number;
  likesCount?: number;
}

const postSchema = new Schema<IPost>(
  {
    title: {
      type: String,
      required: true
    },
    content: {
      type: String,
      required: true
    },
    author: {
      type: String,
      required: true
    },
    tags: {
      type: [String],
      default: []
    },
    published: {
      type: Boolean,
      default: false
    },
    likes: {
      type: Number,
      default: 0
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    images: {
      type: [
        {
          url: { type: String, required: true },
          fileId: { type: String, required: true }
        }
      ],
      default: []
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret: Partial<PostDocument>) {
        delete ret.__v;
        return ret;
      }
    },
    toObject: {
      virtuals: true
    }
  }
);

// Virtual for dynamic likes count from Like collection
postSchema.virtual('likesCount', {
  ref: 'Like',
  localField: '_id',
  foreignField: 'targetId',
  count: true,
  match: { targetType: 'post' }
});

postSchema.index({ createdAt: -1 });
postSchema.index({ userId: 1 });
postSchema.index({ title: 'text', content: 'text' });

export const Post: Model<IPost> = mongoose.model<IPost>('Post', postSchema);

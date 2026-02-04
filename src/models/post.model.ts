import mongoose, { Schema, type Model } from 'mongoose';
import type { IPost } from '../types/index';

interface PostDocument extends IPost {
  __v?: number;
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
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Partial<PostDocument>) {
        delete ret.__v;
        return ret;
      }
    }
  }
);

postSchema.index({ createdAt: -1 });
postSchema.index({ userId: 1 });
postSchema.index({ title: 'text', content: 'text' });

export const Post: Model<IPost> = mongoose.model<IPost>('Post', postSchema);

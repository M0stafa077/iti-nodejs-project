import { model, Schema } from 'mongoose';
import { IComment } from '@/types/comments';

interface CommentDocument extends IComment {
  __v?: number;
  likesCount?: number;
}

const CommentsSchema = new Schema<IComment>(
  {
    content: {
      type: String,
      required: true
    },
    postId: {
      type: String,
      required: true
    },
    userId: {
      type: String,
      required: true
    },
    parentCommentId: {
      type: String,
      required: false
    },
    likes: {
      type: Number,
      required: false
    },
    isEdited: {
      type: Boolean,
      required: false
    },
    editedAt: {
      type: Date,
      required: false
    }
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_doc, ret: Partial<CommentDocument>) => {
        delete ret.__v;
      }
    },
    toObject: {
      virtuals: true,
      transform: (_doc, ret: Partial<CommentDocument>) => {
        delete ret.__v;
      }
    }
  }
);

// Virtual for dynamic likes count from Like collection
CommentsSchema.virtual('likesCount', {
  ref: 'Like',
  localField: '_id',
  foreignField: 'targetId',
  count: true,
  match: { targetType: 'comment' }
});

export const Comment = model<CommentDocument>('Comment', CommentsSchema);

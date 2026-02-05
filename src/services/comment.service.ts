import { CreateCommentInput } from '@/schemas/comment';
import { Comment, Post } from '@/models';
import type { ICommentWithOwner, ICommentWithTimestamps } from '@/types/comments';
import type { PaginationOptions, PaginatedResult } from '@/types';
import { AppError } from '@/utils';
import { ObjectId } from 'mongoose';

interface CommentUpdate {
  content?: string;
}

interface CommentQuery extends PaginationOptions {
  postId: string;
  parentCommentId?: string;
}

type LeanComment = Omit<ICommentWithOwner, 'isOwner'> & { _id: ObjectId };

export async function createComment(
  commentData: CreateCommentInput,
  userId: string
): Promise<ICommentWithTimestamps> {
  const post = await Post.findById(commentData.postId);
  if (!post) {
    throw AppError.badRequest([{ message: 'Post not found' }]);
  }

  const comment = new Comment({
    ...commentData,
    userId,
    likes: 0,
    isEdited: false
  });

  const savedComment = await comment.save();
  return savedComment.toObject() as unknown as ICommentWithTimestamps;
}

export async function getCommentsForPost(
  query: CommentQuery,
  userId: string
): Promise<PaginatedResult<ICommentWithOwner>> {
  const post = await Post.findById(query.postId);
  if (!post) {
    throw AppError.badRequest([{ message: 'Post not found' }]);
  }

  const {
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
    postId,
    parentCommentId
  } = query;
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = { postId };

  if (parentCommentId) {
    filter.parentCommentId = parentCommentId;
  } else {
    filter.parentCommentId = { $exists: false };
  }

  const [comments, totalCount] = await Promise.all([
    Comment.find(filter, { __v: 0 })
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .lean<LeanComment[]>(),
    Comment.countDocuments(filter)
  ]);

  return {
    data: comments.map((c) => ({ ...c, isOwner: c.userId === userId })),
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    limit
  };
}

export async function getCommentById(
  id: string,
  userId: string
): Promise<ICommentWithOwner> {
  const comment = await Comment.findById(id, { __v: 0 }).lean<LeanComment>();

  if (!comment) {
    throw AppError.notFound([{ message: 'Comment not found' }]);
  }

  return { ...comment, isOwner: comment.userId === userId };
}

export async function updateCommentById(
  id: string,
  commentData: CommentUpdate,
  userId: string
): Promise<ICommentWithTimestamps> {
  const comment = await Comment.findById(id);

  if (!comment) {
    throw AppError.notFound([{ message: 'Comment not found' }]);
  }

  if (comment.userId !== userId) {
    throw AppError.forbidden([{ message: 'Not authorized to update this comment' }]);
  }

  const updatedComment = await Comment.findByIdAndUpdate(
    id,
    {
      ...commentData,
      isEdited: true,
      editedAt: new Date()
    },
    { new: true, runValidators: true }
  );

  if (!updatedComment) {
    throw AppError.notFound([{ message: 'Comment not found after update' }]);
  }

  return updatedComment.toObject() as unknown as ICommentWithTimestamps;
}

export async function deleteCommentById(id: string, userId: string) {
  const comment = await Comment.findById(id);

  if (!comment) {
    throw AppError.notFound([{ message: 'Comment not found' }]);
  }

  const isCommentAuthor = comment.userId === userId;
  const post = await Post.findById(comment.postId);
  const isPostAuthor = post?.userId?.toString() === userId;

  const canDelete = isCommentAuthor || isPostAuthor;

  if (!canDelete) {
    throw AppError.forbidden([{ message: 'Not authorized to delete this comment' }]);
  }

  await Comment.deleteMany({
    $or: [{ _id: id }, { parentCommentId: id }]
  });
}

export type { CommentUpdate, CommentQuery };

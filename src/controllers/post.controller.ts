import type { Response } from 'express';
import { ApiResponse, AppError } from '../utils/index';
import { postService } from '../services/index';
import type { AuthenticatedRequest, IPostUpdate, IUser } from '../types/index';

export async function createPost(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const { title, content, author, tags, userId } = req.body as {
    title: string;
    content: string;
    author: string;
    tags?: string[];
    userId: string;
  };

  const post = await postService.create({
    title,
    content,
    author,
    tags: tags ?? [],
    userId
  });

  return ApiResponse.created(res, post, 'Post created successfully');
}

export async function getAllPosts(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const { posts, currentPage, totalPages, totalCount } = await postService.findAll({
    page,
    limit
  });

  const postsRes = posts.map((post) => {
    const postObj = post.toJSON() as Record<string, unknown>;
    const userId = postObj.userId as IUser;
    postObj.isOwner = userId._id.toString() === req.user.userId;
    return postObj;
  });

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
    postsRes,
    pagination,
    'Posts retrieved successfully'
  );
}

export async function getPostById(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const postId = req.params.id as string;

  const post = await postService.findById(postId);

  if (!post) {
    throw AppError.notFound('Post not found');
  }

  const postRes = post.toJSON() as Record<string, unknown>;
  const userId = postRes.userId as IUser;
  postRes.isOwner = userId._id.toString() === req.user.userId;

  return ApiResponse.success(res, postRes, 'Post retrieved successfully');
}

export async function updatePost(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const postId = req.params.id as string;
  const { title, content, author, tags, published, likes } = req.body as IPostUpdate;

  const post = await postService.findById(postId);

  if (!post) {
    return ApiResponse.success(res, null, 'Post not found');
  }

  const postUserId = post.userId as IUser;
  if (postUserId._id.toString() !== req.user.userId) {
    throw AppError.unauthorized('You are not authorized to update this post');
  }

  const updatedPost = await postService.update(postId, {
    title,
    content,
    author,
    tags,
    published,
    likes
  });

  return ApiResponse.success(res, updatedPost, 'Post updated successfully');
}

export async function deletePost(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const postId = req.params.id as string;

  const post = await postService.findById(postId);

  if (!post) {
    return ApiResponse.success(res, null, 'Post not found');
  }

  const postUserId = post.userId as IUser;
  if (postUserId._id.toString() !== req.user.userId) {
    throw AppError.unauthorized('You are not authorized to delete this post');
  }

  await postService.deleteById(postId);

  return ApiResponse.success(res, null, 'Post deleted successfully');
}

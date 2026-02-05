import type { Response } from 'express';
import sharp from 'sharp';
import { ApiResponse, AppError } from '../utils/index';
import { postService, imageKitService } from '../services/index';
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

  const { data, currentPage, totalPages, totalCount } = await postService.findAll({
    page,
    limit
  });

  const postsRes = data.map((post) => {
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

function parseDateParam(value: string | undefined): Date | undefined {
  if (!value || typeof value !== 'string') return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(value + 'T00:00:00.000Z');
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

function parseToEndOfDay(value: string | undefined): Date | undefined {
  if (!value || typeof value !== 'string') return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(value + 'T23:59:59.999Z');
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export async function searchPosts(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const query = req.query as {
    q?: string;
    page?: string;
    limit?: string;
    fromDate?: string;
    toDate?: string;
    tags?: string;
  };
  const page = Math.max(1, parseInt(query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit ?? '10', 10) || 10));
  const fromDate = parseDateParam(query.fromDate);
  const toDate = parseToEndOfDay(query.toDate);
  const tags = query.tags
    ? (query.tags as string)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
    : undefined;

  const { data, currentPage, totalPages, totalCount } =
    await postService.searchPosts({
      q: query.q,
      page,
      limit,
      fromDate,
      toDate,
      tags
    });

  const postsRes = data.map((post) => {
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
    'Posts search completed successfully'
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

export async function uploadPostImages(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const postId = req.params.id as string;
  const files = req.files as Express.Multer.File[] | undefined;

  if (!files?.length) {
    throw AppError.badRequest('At least one image is required');
  }

  const post = await postService.findById(postId);
  if (!post) {
    throw AppError.notFound('Post not found');
  }

  const postUserId = post.userId as IUser;
  if (postUserId._id.toString() !== req.user.userId) {
    throw AppError.unauthorized('You are not authorized to add images to this post');
  }

  const uploaded: { url: string; fileId: string }[] = [];

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file) continue;

    let buffer = file.buffer;
    let mimetype = file.mimetype;
    try {
      const compressed = await sharp(buffer)
        .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 85 })
        .toBuffer();
      buffer = compressed;
      mimetype = 'image/jpeg';
    } catch {
      // keep original
    }

    const fileForUpload: Express.Multer.File = {
      fieldname: file.fieldname ?? 'images',
      originalname: file.originalname ?? `image-${i}`,
      encoding: file.encoding ?? '7bit',
      mimetype,
      buffer,
      size: buffer.length,
      stream: file.stream,
      destination: file.destination,
      filename: file.filename,
      path: file.path
    };

    const { url, fileId } = await imageKitService.uploadImage(
      fileForUpload,
      'post-images',
      `post-${postId}-${Date.now()}-${i}`
    );
    uploaded.push({ url, fileId });
  }

  const updated = await postService.addImages(postId, uploaded);
  if (!updated) {
    throw AppError.notFound('Post not found');
  }

  return ApiResponse.created(
    res,
    { images: updated.images },
    'Images added to post successfully'
  );
}

export async function deletePostImage(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const postId = req.params.id as string;
  const imageId = req.params.imageId as string;

  const post = await postService.findById(postId);
  if (!post) {
    throw AppError.notFound('Post not found');
  }

  const postUserId = post.userId as IUser;
  if (postUserId._id.toString() !== req.user.userId) {
    throw AppError.unauthorized(
      'You are not authorized to remove images from this post'
    );
  }

  const removed = await postService.removePostImage(postId, imageId);
  if (!removed) {
    throw AppError.notFound('Image not found in this post');
  }

  try {
    await imageKitService.deleteImage(removed.fileId);
  } catch {
    // continue - image removed from post either way
  }

  return ApiResponse.success(res, { removed: true }, 'Post image deleted');
}

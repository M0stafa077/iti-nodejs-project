import { AppError } from '@/utils';
import { Post } from '../models';
import type {
  IPost,
  IPostImage,
  IPostInput,
  IPostUpdate,
  PaginationOptions,
  PaginatedResult,
  IUser
} from '../types';

export async function create(postData: IPostInput): Promise<IPost> {
  const post = new Post(postData);
  return await post.save();
}

export async function findAll(
  options: PaginationOptions = {}
): Promise<PaginatedResult<IPost>> {
  const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
  const skip = (page - 1) * limit;

  const [posts, totalCount] = await Promise.all([
    Post.find()
      .skip(skip)
      .limit(limit)
      .sort(sort)
      .populate('userId', { name: 1, email: 1 }),
    Post.countDocuments()
  ]);

  return {
    data: posts,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    limit
  };
}

export async function findById(id: string): Promise<IPost | null> {
  return await Post.findById(id).populate('userId', { name: 1, email: 1 });
}

export async function update(
  id: string,
  updateData: IPostUpdate
): Promise<IPost | null> {
  return await Post.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true
  }).populate('userId', { name: 1, email: 1 });
}

export async function deleteById(id: string): Promise<IPost | null> {
  return await Post.findByIdAndDelete(id);
}

export async function getPostById(
  id: string
): Promise<{ post: IPost; author: IUser }> {
  const post = await Post.findById(id).populate('userId');

  if (!post) {
    throw AppError.notFound([{ message: 'Post not found' }]);
  }

  const postObj = post.toObject();
  const author = post.userId.toJSON() as IUser;

  return { post: postObj, author };
}

export async function addImages(
  postId: string,
  images: IPostImage[]
): Promise<IPost | null> {
  return await Post.findByIdAndUpdate(
    postId,
    { $push: { images: { $each: images } } },
    { new: true, runValidators: true }
  ).populate('userId', { name: 1, email: 1 });
}

export async function removePostImage(
  postId: string,
  imageId: string
): Promise<IPostImage | null> {
  const post = await Post.findById(postId);
  if (!post || !post.images?.length) return null;

  const image = post.images.find((img) => img.fileId === imageId);
  if (!image) return null;

  await Post.findByIdAndUpdate(postId, {
    $pull: { images: { fileId: imageId } }
  });
  return image;
}

import { Post } from '../models';
import type {
  IPost,
  IPostInput,
  IPostUpdate,
  PaginationOptions,
  PaginatedResult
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

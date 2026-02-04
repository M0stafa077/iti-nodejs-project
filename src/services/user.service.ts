import { User } from '../models/index';
import type {
  IUser,
  IUserInput,
  IUserUpdate,
  PaginationOptions
} from '../types/index';

interface UserFindAllResult {
  users: IUser[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export async function create(userData: IUserInput): Promise<IUser> {
  const user = new User(userData);
  return await user.save();
}

export async function findAll(
  options: PaginationOptions = {}
): Promise<UserFindAllResult> {
  const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
  const skip = (page - 1) * limit;

  const [users, totalCount] = await Promise.all([
    User.find().skip(skip).limit(limit).sort(sort),
    User.countDocuments()
  ]);

  return {
    users,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    limit
  };
}

export async function findById(id: string): Promise<IUser | null> {
  return await User.findById(id);
}

export async function findByEmail(email: string): Promise<IUser | null> {
  return await User.findOne({ email });
}

export async function update(
  id: string,
  updateData: IUserUpdate
): Promise<IUser | null> {
  return await User.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true
  });
}

export async function deleteById(id: string): Promise<IUser | null> {
  return await User.findByIdAndDelete(id);
}

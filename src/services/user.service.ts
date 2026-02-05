import { AppError } from '@/utils';
import { User } from '../models/index';
import type {
  IUser,
  IUserInput,
  IUserUpdate,
  PaginationOptions,
  PaginatedResult,
  SearchUsersOptions
} from '../types/index';

export async function create(userData: IUserInput): Promise<IUser> {
  const user = new User(userData);
  return await user.save();
}

export async function findAll(
  options: PaginationOptions = {}
): Promise<PaginatedResult<IUser>> {
  const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
  const skip = (page - 1) * limit;

  const [users, totalCount] = await Promise.all([
    User.find().skip(skip).limit(limit).sort(sort),
    User.countDocuments()
  ]);

  return {
    data: users,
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

export async function updateProfilePicture(
  userId: string,
  url: string,
  fileId?: string
): Promise<IUser | null> {
  return await User.findByIdAndUpdate(
    userId,
    { profilePicture: url, profilePictureFileId: fileId ?? undefined },
    { new: true, runValidators: true }
  );
}

export async function removeProfilePicture(userId: string): Promise<IUser | null> {
  return await User.findByIdAndUpdate(
    userId,
    { $unset: { profilePicture: 1, profilePictureFileId: 1 } },
    { new: true, runValidators: true }
  );
}

export async function searchUsers(
  options: SearchUsersOptions = {}
): Promise<PaginatedResult<IUser>> {
  const {
    q,
    page = 1,
    limit = 10,
    sort = { createdAt: -1 },
    fromDate,
    toDate
  } = options;

  const conditions: Record<string, unknown>[] = [];

  if (q?.trim()) {
    conditions.push({ $text: { $search: q.trim() } });
  }
  if (fromDate) {
    conditions.push({ createdAt: { $gte: fromDate } });
  }
  if (toDate) {
    conditions.push({ createdAt: { $lte: toDate } });
  }

  if (conditions.length === 0) {
    throw AppError.badRequest([
      { message: 'At least one of q or date range is required' }
    ]);
  }

  const query = conditions.length === 1 ? conditions[0]! : { $and: conditions };
  const skip = (page - 1) * limit;

  const [data, totalCount] = await Promise.all([
    User.find(query).skip(skip).limit(limit).sort(sort),
    User.countDocuments(query)
  ]);

  return {
    data,
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: page,
    limit
  };
}

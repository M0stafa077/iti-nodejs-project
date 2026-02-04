import type { Request, Response } from 'express';
import { ApiResponse, AppError } from '../utils/index';
import { userService } from '../services/index';
import type { AuthenticatedRequest, IUserUpdate, UserRole } from '../types/index';

interface CreateUserBody {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  age: number;
}

export async function createUser(req: Request, res: Response): Promise<Response> {
  const body = req.body as CreateUserBody;
  const { name, email, password, age } = body;
  const role = body.role;

  const existingUser = await userService.findByEmail(email);
  if (existingUser) {
    throw AppError.conflict('User with this email already exists');
  }

  const userData =
    role !== undefined
      ? { name, email, password, role, age }
      : { name, email, password, age };

  const user = await userService.create(userData);

  return ApiResponse.created(res, user, 'User created successfully');
}

export async function getAllUsers(req: Request, res: Response): Promise<Response> {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;

  const { users, currentPage, totalPages, totalCount } = await userService.findAll({
    page,
    limit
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
    users,
    pagination,
    'Users retrieved successfully'
  );
}

export async function getUserById(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const { userId } = req.user;
  const requestedUserId = req.params.id as string;

  if (userId !== requestedUserId) {
    throw AppError.forbidden();
  }

  const user = await userService.findById(requestedUserId);

  if (!user) {
    throw AppError.notFound('User not found');
  }

  return ApiResponse.success(res, user, 'User retrieved successfully');
}

export async function updateUser(req: Request, res: Response): Promise<Response> {
  const userId = req.params.id as string;
  const { name, email, password, role, age } = req.body as IUserUpdate;

  if (email) {
    const existingUser = await userService.findByEmail(email);
    if (existingUser && existingUser._id.toString() !== userId) {
      throw AppError.conflict('Email already in use by another user');
    }
  }

  const user = await userService.update(userId, {
    name,
    email,
    password,
    role,
    age
  });

  if (!user) {
    throw AppError.notFound('User not found');
  }

  return ApiResponse.success(res, user, 'User updated successfully');
}

export async function deleteUser(req: Request, res: Response): Promise<Response> {
  const userId = req.params.id as string;
  const user = await userService.deleteById(userId);

  if (!user) {
    throw AppError.notFound('User not found');
  }

  return ApiResponse.success(res, user, 'User deleted successfully');
}

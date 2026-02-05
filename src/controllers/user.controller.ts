import type { Request, Response } from 'express';
import sharp from 'sharp';
import bcrypt from 'bcrypt';
import { ApiResponse, AppError } from '../utils';
import { userService, imageKitService, passwordResetService } from '../services';
import {
  sendPasswordResetEmail,
  sendPasswordResetConfirmation
} from '@/services/mail.service';
import type { AuthenticatedRequest, IUserUpdate, UserRole } from '../types';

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

  const { data, currentPage, totalPages, totalCount } = await userService.findAll({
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
    data,
    pagination,
    'Users retrieved successfully'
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

export async function searchUsers(req: Request, res: Response): Promise<Response> {
  const query = req.query as {
    q?: string;
    page?: string;
    limit?: string;
    fromDate?: string;
    toDate?: string;
  };
  const page = Math.max(1, parseInt(query.page ?? '1', 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit ?? '10', 10) || 10));
  const fromDate = parseDateParam(query.fromDate);
  const toDate = parseToEndOfDay(query.toDate);

  const { data, currentPage, totalPages, totalCount } =
    await userService.searchUsers({
      q: query.q,
      page,
      limit,
      fromDate,
      toDate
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
    data,
    pagination,
    'Users search completed successfully'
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

export async function uploadProfilePicture(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const file = req.file;
  if (!file) {
    throw AppError.badRequest('Profile picture file is required');
  }

  const userId = req.user.userId;
  const user = await userService.findById(userId);
  if (!user) {
    throw AppError.notFound('User not found');
  }

  let buffer = file.buffer;
  let mimetype = file.mimetype;
  try {
    const compressed = await sharp(buffer)
      .resize(400, 400, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 85 })
      .toBuffer();
    buffer = compressed;
    mimetype = 'image/jpeg';
  } catch {
    // keep original if sharp fails
  }

  const fileForUpload: Express.Multer.File = {
    ...file,
    buffer,
    mimetype
  };

  if (user.profilePictureFileId) {
    try {
      await imageKitService.deleteImage(user.profilePictureFileId);
    } catch {
      // continue even if delete fails (e.g. already removed)
    }
  }

  const { url, fileId } = await imageKitService.uploadImage(
    fileForUpload,
    'profile-pictures',
    `profile-${userId}`
  );

  const updated = await userService.updateProfilePicture(userId, url, fileId);
  if (!updated) {
    throw AppError.notFound('User not found');
  }

  return ApiResponse.success(
    res,
    { profilePicture: updated.profilePicture, fileId },
    'Profile picture updated successfully'
  );
}

export async function deleteProfilePicture(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const userId = req.user.userId;
  const user = await userService.findById(userId);
  if (!user) {
    throw AppError.notFound('User not found');
  }

  if (user.profilePictureFileId) {
    try {
      await imageKitService.deleteImage(user.profilePictureFileId);
    } catch {}
  }

  const updated = await userService.removeProfilePicture(userId);
  if (!updated) {
    throw AppError.notFound('User not found');
  }

  return ApiResponse.success(
    res,
    { profilePicture: null },
    'Profile picture removed'
  );
}

export async function forgotPassword(
  req: Request,
  res: Response
): Promise<Response> {
  const { email } = req.body as { email: string };

  const user = await userService.findByEmail(email);

  if (user) {
    const { plainToken } = passwordResetService.generateResetToken();
    await passwordResetService.saveResetToken(user._id.toString(), plainToken);
    await sendPasswordResetEmail({ name: user.name, email: user.email }, plainToken);
  }

  return ApiResponse.success(
    res,
    null,
    'If an account exists with this email, you will receive a password reset link shortly.'
  );
}

export async function resetPassword(req: Request, res: Response): Promise<Response> {
  const { token, newPassword } = req.body as { token: string; newPassword: string };

  const updated = await passwordResetService.resetPassword(token, newPassword);

  if (!updated) {
    throw AppError.badRequest('Invalid or expired reset token');
  }

  await sendPasswordResetConfirmation({
    name: updated.name,
    email: updated.email
  });

  return ApiResponse.success(
    res,
    null,
    'Password has been reset successfully. You can now log in with your new password.'
  );
}

export async function changePassword(
  req: AuthenticatedRequest,
  res: Response
): Promise<Response> {
  const userId = req.user.userId;

  const { currentPassword, newPassword } = req.body as {
    currentPassword: string;
    newPassword: string;
  };

  const user = await userService.findById(userId);
  if (!user) {
    throw AppError.notFound('User not found');
  }

  const isCurrentValid = await bcrypt.compare(currentPassword, user.password);
  if (!isCurrentValid) {
    throw AppError.unauthorized('Current password is incorrect');
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await userService.update(userId, { password: hashedPassword });

  return ApiResponse.success(res, null, 'Password changed successfully');
}

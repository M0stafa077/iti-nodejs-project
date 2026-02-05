import type { Request, Response, NextFunction } from 'express';
import type { Document, Types } from 'mongoose';
import type { ZodSchema } from 'zod';

// ============================================
// User Types
// ============================================

export type UserRole = 'admin' | 'user';

export interface IUser extends Document {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  age: number;
  profilePicture?: string;
  profilePictureFileId?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUserInput {
  name: string;
  email: string;
  password: string;
  age: number;
  role?: UserRole | undefined;
}

export interface IUserUpdate {
  name?: string | undefined;
  email?: string | undefined;
  password?: string | undefined;
  role?: UserRole | undefined;
  age?: number | undefined;
  profilePicture?: string | undefined;
  profilePictureFileId?: string | undefined;
}

// ============================================
// Post Types
// ============================================

export interface IPostImage {
  url: string;
  fileId: string;
}

export interface IPost extends Document {
  _id: Types.ObjectId;
  title: string;
  content: string;
  author: string;
  tags: string[];
  published: boolean;
  likes: number;
  userId: Types.ObjectId | IUser;
  images?: IPostImage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IPostInput {
  title: string;
  content: string;
  author: string;
  tags: string[];
  published?: boolean | undefined;
  likes?: number | undefined;
  userId: string;
}

export interface IPostUpdate {
  title?: string | undefined;
  content?: string | undefined;
  author?: string | undefined;
  tags?: string[] | undefined;
  published?: boolean | undefined;
  likes?: number | undefined;
  images?: IPostImage[] | undefined;
}

export interface IPostWithOwner extends Omit<IPost, 'userId'> {
  userId: IUser;
  isOwner: boolean;
}

// ============================================
// Donation Types
// ============================================

export type DonationStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface IDonation extends Document {
  _id: Types.ObjectId;
  sessionId: string;
  orderId: string;
  amount: number;
  status: DonationStatus;
  sessionURL?: string | undefined;
  webhookData?: Record<string, unknown> | undefined;
  createdAt: Date;
  updatedAt: Date;
}

export interface IDonationInput {
  sessionId: string;
  orderId: string;
  amount: number;
  sessionURL?: string | undefined;
}

export interface IKashierSession {
  _id: string;
  sessionUrl: string;
  paymentParams: {
    order: string;
    amount: number;
  };
}

export interface IKashierWebhookData {
  merchantOrderId: string;
  transactionId: string;
  redirectUrl: string;
  status: string;
  signatureKeys: string[];
  [key: string]: unknown;
}

// ============================================
// JWT Types
// ============================================

export interface IJwtPayload {
  id: string;
  role: UserRole;
  iat?: number | undefined;
  exp?: number | undefined;
}

// ============================================
// Request Types
// ============================================

export interface RequestUser {
  userId: string;
  role: UserRole;
}

export interface AuthenticatedRequest extends Request {
  user: RequestUser;
}

// ============================================
// Pagination Types
// ============================================

export interface PaginationOptions {
  page?: number | undefined;
  limit?: number | undefined;
  sort?: Record<string, 1 | -1> | undefined;
}

export interface SearchPostsOptions {
  q?: string | undefined;
  page?: number | undefined;
  limit?: number | undefined;
  sort?: Record<string, 1 | -1> | undefined;
  fromDate?: Date | undefined;
  toDate?: Date | undefined;
  tags?: string[] | undefined;
}

export interface SearchUsersOptions {
  q?: string | undefined;
  page?: number | undefined;
  limit?: number | undefined;
  sort?: Record<string, 1 | -1> | undefined;
  fromDate?: Date | undefined;
  toDate?: Date | undefined;
}

export interface PaginatedResult<T> {
  data: T[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface PaginationMeta {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  limit: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// ============================================
// Validation Types
// ============================================

export interface ValidationSchema {
  body?: ZodSchema | undefined;
  params?: ZodSchema | undefined;
  query?: ZodSchema | undefined;
}

export interface ValidationError {
  message: string;
  key?: string | undefined;
  field?: string | undefined;
}

// ============================================
// API Response Types
// ============================================

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  timestamp: string;
}

export interface ApiPaginatedResponse<T> extends ApiSuccessResponse<T[]> {
  pagination: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors: ValidationError[];
  timestamp: string;
}

// ============================================
// Controller Types
// ============================================

export type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<Response | void>;

export type AuthenticatedHandler = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => Promise<Response | void>;

// ============================================
// Like Types
// ============================================
export type {
  LikeTargetType,
  ILike,
  ILikeWithTimestamps,
  ToggleLikeResult,
  LikesCountResult,
  CheckLikeResult
} from './likes';

export * from './mail';

import { Router, type Request, type Response, type NextFunction } from 'express';
import {
  validateSchema,
  authenticate,
  authorize,
  uploadProfilePicture,
  forgotPasswordRateLimiter
} from '@/middlewares';
import { userController, likeController } from '@/controllers';
import {
  updateUserSchema,
  getUserSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  changePasswordSchema,
  searchUsersSchema
} from '@/schemas/user';
import { getUserLikesSchema } from '@/schemas/like';
import type { AuthenticatedRequest } from '@/types';

const router = Router();

router.post(
  '/forgot-password',
  forgotPasswordRateLimiter,
  validateSchema(forgotPasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      return await userController.forgotPassword(req, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.post(
  '/reset-password',
  validateSchema(resetPasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      return await userController.resetPassword(req, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.use(authenticate);

router.patch(
  '/change-password',
  validateSchema(changePasswordSchema),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      return await userController.changePassword(req as AuthenticatedRequest, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.post(
  '/profile-picture',
  uploadProfilePicture,
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      return await userController.uploadProfilePicture(
        req as AuthenticatedRequest,
        res
      );
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.delete(
  '/profile-picture',
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      return await userController.deleteProfilePicture(
        req as AuthenticatedRequest,
        res
      );
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.get(
  '/',
  authorize('admin'),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | undefined> => {
    try {
      return await userController.getAllUsers(req, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.get(
  '/search',
  authorize('admin'),
  validateSchema(searchUsersSchema),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | undefined> => {
    try {
      return await userController.searchUsers(req, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.get(
  '/:userId/likes',
  validateSchema(getUserLikesSchema),
  async (req: Request, res: Response) => {
    return await likeController.getUserLikes(req as AuthenticatedRequest, res);
  }
);

router.get(
  '/:id',
  authorize('user', 'admin'),
  validateSchema(getUserSchema),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | undefined> => {
    try {
      return await userController.getUserById(req as AuthenticatedRequest, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.patch(
  '/:id',
  validateSchema(updateUserSchema),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | undefined> => {
    try {
      return await userController.updateUser(req, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

router.delete(
  '/:id',
  validateSchema(getUserSchema),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | undefined> => {
    try {
      return await userController.deleteUser(req, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

export default router;

import { Router, type Request, type Response, type NextFunction } from 'express';
import { validateSchema, authenticate, authorize } from '../middlewares/index';
import { userController, likeController } from '../controllers/index';
import { updateUserSchema, getUserSchema } from '../schemas/user/index';
import { getUserLikesSchema } from '../schemas/like';
import type { AuthenticatedRequest } from '../types/index';

const router = Router();

router.use(authenticate);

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

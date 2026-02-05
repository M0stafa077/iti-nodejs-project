import { Router, type Request, type Response } from 'express';
import * as likeController from '../controllers/like.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { validateSchema } from '../middlewares/validateSchema.middleware';
import {
  toggleLikeSchema,
  getLikesCountSchema,
  checkLikeSchema
} from '../schemas/like';
import type { AuthenticatedRequest } from '../types/index';

const router = Router();

router.use(authenticate);

// POST /likes - Toggle like on post or comment
router.post(
  '/',
  validateSchema(toggleLikeSchema),
  async (req: Request, res: Response) => {
    return await likeController.toggleLike(req as AuthenticatedRequest, res);
  }
);

// GET /likes/count - Get likes count for a target
router.get(
  '/count',
  validateSchema(getLikesCountSchema),
  async (req: Request, res: Response) => {
    return await likeController.getLikesCount(req as AuthenticatedRequest, res);
  }
);

// GET /likes/check - Check if user liked a target
router.get(
  '/check',
  validateSchema(checkLikeSchema),
  async (req: Request, res: Response) => {
    return await likeController.checkLike(req as AuthenticatedRequest, res);
  }
);

export default router;

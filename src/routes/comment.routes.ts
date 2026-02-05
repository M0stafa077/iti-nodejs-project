import { Router, type Request, type Response } from 'express';
import * as commentController from '../controllers/comment.controller';
import { authenticate } from '../middlewares/authenticate.middleware';
import { validateSchema } from '../middlewares/validateSchema.middleware';
import {
  createCommentSchema,
  updateCommentSchema,
  getCommentSchema,
  deleteCommentSchema,
  getCommentsSchema
} from '../schemas/comment';
import type { AuthenticatedRequest } from '../types/index';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  validateSchema(createCommentSchema),
  async (req: Request, res: Response) => {
    return await commentController.createComment(req as AuthenticatedRequest, res);
  }
);

router.get(
  '/',
  validateSchema(getCommentsSchema),
  async (req: Request, res: Response) => {
    return await commentController.getAllComments(req as AuthenticatedRequest, res);
  }
);

router.get(
  '/:id',
  validateSchema(getCommentSchema),
  async (req: Request, res: Response) => {
    return await commentController.getCommentById(req as AuthenticatedRequest, res);
  }
);

router.patch(
  '/:id',
  validateSchema(updateCommentSchema),
  async (req: Request, res: Response) => {
    return await commentController.updateComment(req as AuthenticatedRequest, res);
  }
);

router.delete(
  '/:id',
  validateSchema(deleteCommentSchema),
  async (req: Request, res: Response) => {
    return await commentController.deleteComment(req as AuthenticatedRequest, res);
  }
);

export default router;

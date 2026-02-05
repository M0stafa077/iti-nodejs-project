import { Router, type Request, type Response } from 'express';
import { validateSchema, authenticate } from '../middlewares/index';
import { postController } from '../controllers/index';
import * as commentController from '../controllers/comment.controller';
import {
  createPostSchema,
  updatePostSchema,
  getPostSchema
} from '../schemas/post/index';
import { getPostCommentsSchema } from '../schemas/comment';
import type { AuthenticatedRequest } from '../types/index';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  validateSchema(createPostSchema),
  async (req: Request, res: Response) => {
    return await postController.createPost(req as AuthenticatedRequest, res);
  }
);

router.get('/', async (req: Request, res: Response) => {
  return await postController.getAllPosts(req as AuthenticatedRequest, res);
});

router.get(
  '/:id',
  validateSchema(getPostSchema),
  async (req: Request, res: Response) => {
    return await postController.getPostById(req as AuthenticatedRequest, res);
  }
);

router.patch(
  '/:id',
  validateSchema(updatePostSchema),
  async (req: Request, res: Response) => {
    return await postController.updatePost(req as AuthenticatedRequest, res);
  }
);

router.delete(
  '/:id',
  validateSchema(getPostSchema),
  async (req: Request, res: Response) => {
    return await postController.deletePost(req as AuthenticatedRequest, res);
  }
);

// GET /posts/:postId/comments - Get comments for a specific post
router.get(
  '/:postId/comments',
  validateSchema(getPostCommentsSchema),
  async (req: Request, res: Response) => {
    return await commentController.getCommentsForPost(
      req as AuthenticatedRequest,
      res
    );
  }
);

export default router;

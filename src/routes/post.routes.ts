import { Router, type Request, type Response } from 'express';
import { validateSchema, authenticate, uploadPostImages } from '@/middlewares';
import { postController } from '@/controllers';
import { commentController } from '@/controllers';
import {
  createPostSchema,
  updatePostSchema,
  getPostSchema,
  deletePostImageSchema,
  searchPostsSchema
} from '@/schemas/post';
import { getPostCommentsSchema } from '@/schemas/comment';
import type { AuthenticatedRequest } from '@/types';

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
  '/search',
  validateSchema(searchPostsSchema),
  async (req: Request, res: Response) => {
    return await postController.searchPosts(req as AuthenticatedRequest, res);
  }
);

router.post(
  '/:id/images',
  validateSchema(getPostSchema),
  uploadPostImages,
  async (req: Request, res: Response) => {
    return await postController.uploadPostImages(req as AuthenticatedRequest, res);
  }
);

router.delete(
  '/:id/images/:imageId',
  validateSchema(deletePostImageSchema),
  async (req: Request, res: Response) => {
    return await postController.deletePostImage(req as AuthenticatedRequest, res);
  }
);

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

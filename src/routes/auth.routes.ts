import { Router, type Request, type Response, type NextFunction } from 'express';
import { validateSchema } from '../middlewares/index';
import { signupSchema, loginSchema } from '../schemas/auth/index';
import { authController } from '../controllers/index';

const router = Router();

router.post(
  '/signup',
  validateSchema(signupSchema),
  async (req: Request, res: Response, _next: NextFunction): Promise<Response> => {
    return await authController.signup(req, res);
  }
);

router.post(
  '/login',
  validateSchema(loginSchema),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<Response | undefined> => {
    try {
      return await authController.login(req, res);
    } catch (error) {
      next(error);
      return undefined;
    }
  }
);

export default router;

import { Router, type Request, type Response } from 'express';
import { validateSchema, authenticate } from '../middlewares/index';
import { donationController } from '../controllers/index';
import { donateSchema } from '../schemas/donation/index';

const router = Router();

router.post(
  '/',
  authenticate,
  validateSchema(donateSchema),
  async (req: Request, res: Response) => {
    return await donationController.createDonation(req, res);
  }
);

router.post('/webhook', async (req: Request, res: Response) => {
  return await donationController.webhook(req, res);
});

export default router;

import { Router } from 'express';
import postRoutes from './post.routes';
import userRoutes from './user.routes';
import authRoutes from './auth.routes';
import donationRoutes from './donation.routes';

const router = Router();

router.use('/posts', postRoutes);
router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/donation', donationRoutes);

export default router;

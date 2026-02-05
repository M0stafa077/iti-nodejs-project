import { Router } from 'express';
import postRoutes from './post.routes';
import userRoutes from './user.routes';
import authRoutes from './auth.routes';
import donationRoutes from './donation.routes';
import commentRoutes from './comment.routes';
import likeRoutes from './like.routes';

const router = Router();

router.use('/posts', postRoutes);
router.use('/users', userRoutes);
router.use('/auth', authRoutes);
router.use('/donation', donationRoutes);
router.use('/comments', commentRoutes);
router.use('/likes', likeRoutes);

export default router;

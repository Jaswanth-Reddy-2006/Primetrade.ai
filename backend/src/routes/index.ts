import { Router } from 'express';
import authRoutes from './auth.routes';
import taskRoutes from './task.routes';
import feedbackRoutes from './feedback.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tasks', taskRoutes);
router.use('/feedback', feedbackRoutes);

export default router;

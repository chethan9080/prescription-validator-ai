import { Router } from 'express';
import authRoutes from './authRoutes.js';
import userRoutes from './userRoutes.js';
import prescriptionRoutes from './prescriptionRoutes.js';
import validationRoutes from './validationRoutes.js';
import resultRoutes from './resultRoutes.js';
import chatRoutes from './chatRoutes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.get('/test', (req, res) => res.json({ status: 'ok', message: 'API router reachable' }));
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/prescriptions', prescriptionRoutes);
router.use('/prescriptions/:id', validationRoutes);
router.use('/results', resultRoutes);
router.use('/chat', chatRoutes);

export default router;

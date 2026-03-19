import { Router } from 'express';
import { ValidationController } from '../controllers/validationController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.use(authenticate);

// GET /api/results/:id — full report (medicines + validation + conditions)
router.get('/:id', ValidationController.getFullResult);

// GET /api/results/:id/conditions — conditions only
router.get('/:id/conditions', ValidationController.inferConditions);

export default router;

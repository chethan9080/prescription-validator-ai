import { Router } from 'express';
import { UserController } from '../controllers/userController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

// All user routes are protected
router.use(authenticate);

router.get('/', UserController.getAll);
router.get('/:id', UserController.getById);
router.post('/', UserController.create);
router.delete('/:id', UserController.remove);

export default router;

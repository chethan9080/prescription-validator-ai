import { Router } from 'express';
import { ValidationController } from '../controllers/validationController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router({ mergeParams: true }); // inherit :id from parent

router.use(authenticate);

router.post('/validate', ValidationController.validate);
router.get('/validation', ValidationController.getResult);

export default router;

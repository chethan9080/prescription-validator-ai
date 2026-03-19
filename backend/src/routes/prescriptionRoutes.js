import { Router } from 'express';
import { PrescriptionController } from '../controllers/prescriptionController.js';
import { authenticate } from '../middleware/authenticate.js';
import { handleUpload } from '../middleware/upload.js';

const router = Router();

router.use(authenticate);

router.get('/', PrescriptionController.getAll);
router.get('/:id', PrescriptionController.getById);
router.post('/', handleUpload, PrescriptionController.upload);
router.post('/:id/reprocess', PrescriptionController.reprocess);
router.delete('/:id', PrescriptionController.delete);

export default router;

import { Router } from 'express';
import { ChatController } from '../controllers/chatController.js';
import { authenticate } from '../middleware/authenticate.js';

const router = Router();

router.use(authenticate);

router.post('/', ChatController.stream);       // stream chat response
router.get('/', ChatController.list);          // list conversations
router.get('/:id', ChatController.get);        // get conversation + messages
router.delete('/:id', ChatController.delete);  // delete conversation

export default router;

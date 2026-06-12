import { Router } from 'express';
import { loginController, getProfileController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/login', loginController);
router.get('/profile', authenticate, getProfileController);

export default router;

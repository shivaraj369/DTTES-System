import { Router } from 'express';
import {
  register,
  login,
  verifyToken,
  getProfile,
} from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/verify', authenticate, verifyToken);
router.get('/profile', authenticate, getProfile);

export default router;

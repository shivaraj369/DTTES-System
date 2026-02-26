import { Router } from 'express';
import {
  initiatePayment,
  confirmPayment,
  getPaymentStatus,
} from '../controllers/paymentController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/initiate', authenticateOptional, initiatePayment);
router.post('/confirm', authenticateOptional, confirmPayment);
router.get('/:challanId/status', authenticateOptional, getPaymentStatus);

// Optional authentication for public payment endpoints
function authenticateOptional(req: any, res: any, next: any) {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    authenticate(req, res, next);
  } else {
    next();
  }
}

export default router;

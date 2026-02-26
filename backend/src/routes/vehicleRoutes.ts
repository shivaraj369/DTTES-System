import { Router } from 'express';
import {
  getVehicleByNumber,
  updateVehicleDocuments,
} from '../controllers/vehicleController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/:registrationNumber', authenticate, getVehicleByNumber);
router.patch('/:registrationNumber/documents', authenticate, updateVehicleDocuments);

export default router;

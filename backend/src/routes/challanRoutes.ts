import { Router } from 'express';
import {
  createNewChallan,
  getChallan,
  getOfficerChallans,
  updateChallanStatusRoute,
} from '../controllers/challanController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, authorize(['POLICE', 'ADMIN']), createNewChallan);
router.get('/officer/list', authenticate, authorize(['POLICE']), getOfficerChallans);
router.get('/:challanId', authenticate, getChallan);
router.patch('/:challanId/status', authenticate, authorize(['POLICE', 'ADMIN']), updateChallanStatusRoute);

export default router;

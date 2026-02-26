import { Router } from 'express';
import {
  getAnalyticsDashboard,
  getBehaviorAnalytics,
  getSuspiciousOfficers,
  getChallanAnalytics,
  getOfficerBehaviorMetricsController,
  getHashChainVerification,
  getDashboardData,
} from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All admin routes require authentication and ADMIN role
router.use(authenticate);
router.use(authorize(['ADMIN']));

// Dashboard endpoints
router.get('/dashboard', getDashboardData);
router.get('/analytics/dashboard', getAnalyticsDashboard);
router.get('/analytics/behavior', getBehaviorAnalytics);
router.get('/analytics/challans', getChallanAnalytics);

// Officer monitoring
router.get('/officers', getSuspiciousOfficers);
router.get('/officers/:officerId/metrics', getOfficerBehaviorMetricsController);
router.get('/officers/:officerId/suspicious', getBehaviorAnalytics);

// Tamper detection & verification
router.get('/audit-logs/:challanId/verify-chain', getHashChainVerification);

export default router;

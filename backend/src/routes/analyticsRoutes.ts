import express from 'express';
import { authenticate } from '../middleware/auth';
import {
  getOfficerAnomalies,
  getTransparencyReport,
  compareOfficers,
  getIntegrityCheck
} from '../controllers/analyticsController';

const router = express.Router();

/**
 * BEHAVIORAL ANALYTICS ROUTES
 * These endpoints provide the innovation:
 * - Officer anomaly detection
 * - Transparency reports
 * - Statistical analysis
 */

// Get officer anomalies and behavioral analysis
router.get('/officer-anomalies', authenticate, getOfficerAnomalies);

// Get transparency report (system-wide analysis)
router.get('/transparency-report', authenticate, getTransparencyReport);

// Compare specific officer with peers
router.get('/compare/:officerId', authenticate, compareOfficers);

// Data integrity verification
router.get('/integrity-check', authenticate, getIntegrityCheck);

export default router;

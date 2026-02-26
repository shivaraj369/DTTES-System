import { query } from '../config/database';

export interface SuspiciousPattern {
  pattern_type: string;
  threshold: number;
  current_value: number;
  alert_generated: boolean;
  description?: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface OfficerBehaviorMetrics {
  officerId: string;
  totalChallansIssued: number;
  totalChallansCancelled: number;
  cancellationRate: number;
  averageFineAmount: number;
  fineVariance: number;
  fraudDetectionRate: number;
  finesCollected: number;
  collectionRate: number;
  suspiciousPatterns: SuspiciousPattern[];
  riskScore: number;
}

/**
 * Comprehensive behavior analysis with anomaly detection
 * Detects potential corruption, bribery, and unethical practices
 */
export const analyzeBehaviorPatterns = async (
  officerId: string
): Promise<SuspiciousPattern[]> => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  try {
    // Check for repeated challan cancellations
    const cancellationResult = await query(
      `SELECT COUNT(*) as cancellation_count FROM challans 
       WHERE officer_id = $1 AND status = 'CANCELLED' 
       AND DATE(updated_at) = DATE($2)`,
      [officerId, today]
    );

    const cancellationCount = parseInt(
      cancellationResult.rows[0]?.cancellation_count || 0
    );
    const cancellationThreshold = 5;

    // Check for unusually high number of challans in a day
    const challanCountResult = await query(
      `SELECT COUNT(*) as challan_count FROM challans 
       WHERE officer_id = $1 AND DATE(created_at) = DATE($2)`,
      [officerId, today]
    );

    const challanCount = parseInt(challanCountResult.rows[0]?.challan_count || 0);
    const challanThreshold = 100;

    // Check average fine amount (potential bribery indicator)
    const fineAmountResult = await query(
      `SELECT AVG(fine_amount) as avg_fine, STDDEV(fine_amount) as fine_variance FROM challans 
       WHERE officer_id = $1 AND DATE(created_at) = DATE($2)`,
      [officerId, today]
    );

    const avgFine = parseFloat(fineAmountResult.rows[0]?.avg_fine || 0);
    const fineThreshold = 5000; // Unusually high average fine

    // Check for high fraud detection rate
    const fraudRateResult = await query(
      `SELECT 
        COUNT(*) as total_challans,
        SUM(CASE WHEN ai_fraud_score > 50 THEN 1 ELSE 0 END) as fraud_detected
       FROM challans 
       WHERE officer_id = $1 AND DATE(created_at) = DATE($2)`,
      [officerId, today]
    );

    const totalChallans = parseInt(
      fraudRateResult.rows[0]?.total_challans || 0
    );
    const fraudDetected = parseInt(fraudRateResult.rows[0]?.fraud_detected || 0);
    const fraudRate = totalChallans > 0 ? (fraudDetected / totalChallans) * 100 : 0;
    const fraudThreshold = 30;

    // Check collection rate (low collection = potential bribery acceptance)
    const collectionResult = await query(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) as paid
       FROM challans 
       WHERE officer_id = $1 AND DATE(created_at) = DATE($2)`,
      [officerId, today]
    );

    const totalChallanGenerated = parseInt(collectionResult.rows[0]?.total || 0);
    const paidChallans = parseInt(collectionResult.rows[0]?.paid || 0);
    const collectionRate = totalChallanGenerated > 0 
      ? (paidChallans / totalChallanGenerated) * 100 
      : 0;
    const collectionThreshold = 50; // Less than 50% collection is suspicious

    // Analyze fine consistency (highly variable fines = potential discrimination)
    const fineConsistencyResult = await query(
      `SELECT 
        violation_type,
        AVG(fine_amount) as avg_fine_by_type,
        STDDEV(fine_amount) as variance_by_type,
        COUNT(*) as count
       FROM challans 
       WHERE officer_id = $1 AND DATE(created_at) >= DATE($2) - INTERVAL '30 days'
       GROUP BY violation_type
       HAVING COUNT(*) > 2`,
      [officerId, today]
    );

    const consistencyIssues: any[] = fineConsistencyResult.rows.filter(row => 
      row.variance_by_type > (row.avg_fine_by_type * 0.5)
    );

    const suspiciousPatterns: SuspiciousPattern[] = [];

    // Pattern 1: High Cancellation Rate
    if (cancellationCount > cancellationThreshold) {
      suspiciousPatterns.push({
        pattern_type: 'HIGH_CANCELLATION_RATE',
        threshold: cancellationThreshold,
        current_value: cancellationCount,
        alert_generated: true,
        description: `Officer cancelled ${cancellationCount} challans today (threshold: ${cancellationThreshold})`,
        severity: cancellationCount > 10 ? 'CRITICAL' : 'HIGH',
      });
      await storePattern(officerId, 'HIGH_CANCELLATION_RATE', cancellationCount);
    }

    // Pattern 2: Excessive Challan Issuance
    if (challanCount > challanThreshold) {
      suspiciousPatterns.push({
        pattern_type: 'EXCESSIVE_CHALLAN_ISSUANCE',
        threshold: challanThreshold,
        current_value: challanCount,
        alert_generated: true,
        description: `Officer issued ${challanCount} challans today (threshold: ${challanThreshold})`,
        severity: 'MEDIUM',
      });
      await storePattern(officerId, 'EXCESSIVE_CHALLAN_ISSUANCE', challanCount);
    }

    // Pattern 3: Unusually High Fines (Bribery indicator)
    if (avgFine > fineThreshold) {
      suspiciousPatterns.push({
        pattern_type: 'UNUSUALLY_HIGH_FINES',
        threshold: fineThreshold,
        current_value: avgFine,
        alert_generated: true,
        description: `Average fine amount ₹${avgFine.toFixed(2)} exceeds threshold of ₹${fineThreshold}`,
        severity: avgFine > 7500 ? 'CRITICAL' : 'HIGH',
      });
      await storePattern(officerId, 'UNUSUALLY_HIGH_FINES', avgFine);
    }

    // Pattern 4: High Fraud Detection Rate
    if (fraudRate > fraudThreshold) {
      suspiciousPatterns.push({
        pattern_type: 'HIGH_FRAUD_DETECTION_RATE',
        threshold: fraudThreshold,
        current_value: fraudRate,
        alert_generated: true,
        description: `${fraudRate.toFixed(2)}% of issues detected as fraudulent (threshold: ${fraudThreshold}%)`,
        severity: fraudRate > 60 ? 'CRITICAL' : 'HIGH',
      });
      await storePattern(officerId, 'HIGH_FRAUD_DETECTION_RATE', fraudRate);
    }

    // Pattern 5: Low Collections (Potential bribery)
    if (totalChallanGenerated > 5 && collectionRate < collectionThreshold) {
      suspiciousPatterns.push({
        pattern_type: 'LOW_COLLECTION_RATE',
        threshold: collectionThreshold,
        current_value: collectionRate,
        alert_generated: true,
        description: `Only ${collectionRate.toFixed(2)}% of generated challans paid (threshold: ${collectionThreshold}%)`,
        severity: collectionRate < 20 ? 'CRITICAL' : 'HIGH',
      });
      await storePattern(officerId, 'LOW_COLLECTION_RATE', collectionRate);
    }

    // Pattern 6: Fine Inconsistency (Discriminatory behavior)
    if (consistencyIssues.length > 0) {
      suspiciousPatterns.push({
        pattern_type: 'FINE_INCONSISTENCY',
        threshold: 50,
        current_value: consistencyIssues.length,
        alert_generated: true,
        description: `Found ${consistencyIssues.length} violation types with inconsistent fine amounts`,
        severity: 'MEDIUM',
      });
      await storePattern(officerId, 'FINE_INCONSISTENCY', consistencyIssues.length);
    }

    return suspiciousPatterns;
  } catch (error) {
    console.error('Behavior analysis error:', error);
    return [];
  }
};

/**
 * Calculate comprehensive behavior metrics for an officer
 */
export const getOfficerBehaviorMetrics = async (
  officerId: string,
  days: number = 30
): Promise<OfficerBehaviorMetrics> => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const result = await query(
    `SELECT 
      COUNT(*) as total_issued,
      SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) as total_cancelled,
      SUM(CASE WHEN status = 'PAID' THEN 1 ELSE 0 END) as total_paid,
      SUM(CASE WHEN status = 'PAID' THEN fine_amount ELSE 0 END) as total_collected,
      AVG(fine_amount) as avg_fine,
      STDDEV(fine_amount) as fine_variance,
      SUM(CASE WHEN ai_fraud_score > 50 THEN 1 ELSE 0 END) as fraud_count
     FROM challans 
     WHERE officer_id = $1 AND created_at >= $2`,
    [officerId, startDate]
  );

  const metrics = result.rows[0];
  const totalIssued = parseInt(metrics.total_issued || 0);
  const totalCancelled = parseInt(metrics.total_cancelled || 0);
  const totalPaid = parseInt(metrics.total_paid || 0);
  const totalCollected = parseFloat(metrics.total_collected || 0);
  const avgFine = parseFloat(metrics.avg_fine || 0);
  const fineVariance = parseFloat(metrics.fine_variance || 0);
  const fraudCount = parseInt(metrics.fraud_count || 0);

  const cancellationRate = totalIssued > 0 ? (totalCancelled / totalIssued) * 100 : 0;
  const collectionRate = totalIssued > 0 ? (totalPaid / totalIssued) * 100 : 0;
  const fraudRate = totalIssued > 0 ? (fraudCount / totalIssued) * 100 : 0;

  // Calculate risk score (0-100)
  let riskScore = 0;
  if (cancellationRate > 20) riskScore += 25;
  if (avgFine > 5000) riskScore += 25;
  if (collectionRate < 50 && totalIssued > 10) riskScore += 25;
  if (fraudRate > 30) riskScore += 25;

  const suspiciousPatterns = await analyzeBehaviorPatterns(officerId);

  return {
    officerId,
    totalChallansIssued: totalIssued,
    totalChallansCancelled: totalCancelled,
    cancellationRate,
    averageFineAmount: avgFine,
    fineVariance,
    fraudDetectionRate: fraudRate,
    finesCollected: totalCollected,
    collectionRate,
    suspiciousPatterns,
    riskScore: Math.min(100, riskScore),
  };
};

export const storePattern = async (
  officerId: string,
  patternType: string,
  value: number
): Promise<void> => {
  const threshold = getThresholdForPattern(patternType);

  await query(
    `INSERT INTO behavior_patterns (
      officer_id,
      pattern_type,
      value,
      threshold,
      is_suspicious,
      alert_generated,
      metric_date
    ) VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)`,
    [officerId, patternType, value, threshold, value > threshold, true]
  );
};

export const getThresholdForPattern = (patternType: string): number => {
  const thresholds: { [key: string]: number } = {
    HIGH_CANCELLATION_RATE: 5,
    EXCESSIVE_CHALLAN_ISSUANCE: 100,
    UNUSUALLY_HIGH_FINES: 2000,
    HIGH_FRAUD_DETECTION_RATE: 30,
  };

  return thresholds[patternType] || 0;
};

export const getOfficerBehaviorReport = async (
  officerId: string,
  startDate: string,
  endDate: string
): Promise<any> => {
  const result = await query(
    `SELECT * FROM behavior_patterns 
     WHERE officer_id = $1 
     AND metric_date BETWEEN $2 AND $3
     ORDER BY metric_date DESC`,
    [officerId, startDate, endDate]
  );

  return result.rows;
};

export const getAllSuspiciousOfficers = async (): Promise<string[]> => {
  const result = await query(
    `SELECT DISTINCT officer_id FROM behavior_patterns 
     WHERE is_suspicious = TRUE AND metric_date = CURRENT_DATE`
  );

  return result.rows.map((row: any) => row.officer_id);
};

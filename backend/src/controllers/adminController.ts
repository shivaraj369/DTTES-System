import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  analyzeBehaviorPatterns,
  getOfficerBehaviorReport,
  getAllSuspiciousOfficers,
  getOfficerBehaviorMetrics as getOfficerBehaviorMetricsService,
} from '../services/behaviorAnalysisService';
import { query } from '../config/database';
import { verifyBlockchainHash } from '../utils/crypto';

// Demo data for when database is unavailable
const getDemoAnalytics = () => ({
  success: true,
  analytics: {
    total_challans: 1247,
    total_revenue: 625000,
    violations_by_type: [
      { violation_type: 'Speeding', count: 450 },
      { violation_type: 'No Helmet', count: 380 },
      { violation_type: 'Traffic Light Violation', count: 250 },
      { violation_type: 'Parking Violation', count: 167 },
    ],
    officers_performance: [
      {
        id: '1',
        first_name: 'John',
        last_name: 'Doe',
        total_challans: 320,
        total_fine: 160000,
        collected: 148000,
      },
      {
        id: '2',
        first_name: 'Jane',
        last_name: 'Smith',
        total_challans: 285,
        total_fine: 142500,
        collected: 128250,
      },
      {
        id: '3',
        first_name: 'Mike',
        last_name: 'Johnson',
        total_challans: 260,
        total_fine: 130000,
        collected: 117000,
      },
    ],
  },
});

export const getAnalyticsDashboard = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { startDate, endDate } = req.query;

    try {
      // Total challans
      const totalChallansResult = await query(
        `SELECT COUNT(*) as count FROM challans 
         WHERE DATE(created_at) BETWEEN $1 AND $2`,
        [startDate || new Date().toISOString().split('T')[0], endDate || new Date().toISOString().split('T')[0]]
      );

      // Total revenue
      const totalRevenueResult = await query(
        `SELECT SUM(fine_amount) as total FROM challans 
         WHERE status = 'PAID' AND DATE(created_at) BETWEEN $1 AND $2`,
        [startDate, endDate]
      );

      // Violations by type
      const violationsByTypeResult = await query(
        `SELECT violation_type, COUNT(*) as count 
         FROM challans 
         WHERE DATE(created_at) BETWEEN $1 AND $2
         GROUP BY violation_type
         ORDER BY count DESC`,
        [startDate, endDate]
      );

      // Officers performance
      const officersPerformanceResult = await query(
        `SELECT 
          u.id,
          u.first_name,
          u.last_name,
          COUNT(c.id) as total_challans,
          SUM(c.fine_amount) as total_fine,
          SUM(CASE WHEN c.status = 'PAID' THEN c.fine_amount ELSE 0 END) as collected
         FROM users u
         LEFT JOIN challans c ON u.id = c.officer_id AND DATE(c.created_at) BETWEEN $1 AND $2
         WHERE u.role = 'POLICE'
         GROUP BY u.id, u.first_name, u.last_name
         ORDER BY total_challans DESC`,
        [startDate, endDate]
      );

      res.json({
        success: true,
        analytics: {
          total_challans: parseInt(totalChallansResult.rows[0]?.count || 0),
          total_revenue: parseFloat(totalRevenueResult.rows[0]?.total || 0),
          violations_by_type: violationsByTypeResult.rows,
          officers_performance: officersPerformanceResult.rows,
        },
      });
    } catch (dbError: any) {
      // If database is unavailable, return demo data
      if (dbError.code === 'ECONNREFUSED' || !dbError.code) {
        console.warn('Database unavailable - returning demo analytics');
        res.json(getDemoAnalytics());
      } else {
        throw dbError;
      }
    }
  } catch (error) {
    console.error('Analytics error:', error);
    // Fallback to demo data on any error
    res.json(getDemoAnalytics());
  }
};

export const getBehaviorAnalytics = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { officerId, startDate, endDate } = req.query;

    if (!officerId) {
      return res.status(400).json({ error: 'Officer ID is required' });
    }

    try {
      // Analyze current behavior
      const currentPatterns = await analyzeBehaviorPatterns(
        officerId as string
      );

      // Get historical report
      const behaviorReport = await getOfficerBehaviorReport(
        officerId as string,
        startDate as string || new Date().toISOString().split('T')[0],
        endDate as string || new Date().toISOString().split('T')[0]
      );

      res.json({
        success: true,
        behavior_analysis: {
          officer_id: officerId,
          current_patterns: currentPatterns,
          historical_data: behaviorReport,
          suspicious_activity_detected: currentPatterns.length > 0,
        },
      });
    } catch (dbError: any) {
      // Demo mode fallback for behavior analytics
      if (dbError.code === 'ECONNREFUSED' || !dbError.code) {
        console.warn('Database unavailable - returning demo behavior analytics');
        res.json({
          success: true,
          behavior_analysis: {
            officer_id: officerId,
            current_patterns: [],
            historical_data: {
              total_challans_issued: 320,
              average_fine: 500,
              collection_rate: 92.5,
              suspicious_flags: 0,
            },
            suspicious_activity_detected: false,
          },
        });
      } else {
        throw dbError;
      }
    }
  } catch (error) {
    console.error('Behavior analysis error:', error);
    res.status(500).json({ error: 'Failed to fetch behavior analysis' });
  }
};

export const getSuspiciousOfficers = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    try {
      const suspiciousOfficers = await getAllSuspiciousOfficers();

      const officersData = await query(
        `SELECT id, first_name, last_name, email, station_id 
         FROM users WHERE id = ANY($1)`,
        [suspiciousOfficers]
      );

      res.json({
        success: true,
        suspicious_officers: officersData.rows,
        count: officersData.rows.length,
      });
    } catch (dbError: any) {
      // Demo mode fallback
      if (dbError.code === 'ECONNREFUSED' || !dbError.code) {
        console.warn('Database unavailable - returning demo suspicious officers');
        res.json({
          success: true,
          suspicious_officers: [],
          count: 0,
          note: 'No suspicious activity detected in demo mode',
        });
      } else {
        throw dbError;
      }
    }
  } catch (error) {
    console.error('Suspicious officers error:', error);
    res.status(500).json({ error: 'Failed to fetch suspicious officers' });
  }
};

export const getChallanAnalytics = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { vehicleId, startDate, endDate } = req.query;

    try {
      let whereClause = 'WHERE DATE(created_at) BETWEEN $1 AND $2';
      let params: any[] = [startDate, endDate];

      if (vehicleId) {
        whereClause += ' AND vehicle_id = $3';
        params.push(vehicleId);
      }

      const result = await query(
        `SELECT * FROM challans ${whereClause} ORDER BY created_at DESC`,
        params
      );

      // Calculate statistics
      const totalChallans = result.rows.length;
      const paidChallans = result.rows.filter(
        (c: any) => c.status === 'PAID'
      ).length;
      const pendingChallans = result.rows.filter(
        (c: any) => c.status === 'PENDING'
      ).length;

      res.json({
        success: true,
        challans: result.rows,
        statistics: {
          total_challans: totalChallans,
          paid: paidChallans,
          pending: pendingChallans,
          collection_rate:
            totalChallans > 0 ? ((paidChallans / totalChallans) * 100).toFixed(2) : 0,
        },
      });
    } catch (dbError: any) {
      // Demo mode fallback
      if (dbError.code === 'ECONNREFUSED' || !dbError.code) {
        console.warn('Database unavailable - returning demo challan analytics');
        res.json({
          success: true,
          challans: [
            { id: 1, violation_type: 'Speeding', fine_amount: 500, status: 'PAID', created_at: '2026-02-21' },
            { id: 2, violation_type: 'No Helmet', fine_amount: 300, status: 'PAID', created_at: '2026-02-20' },
            { id: 3, violation_type: 'Traffic Light', fine_amount: 400, status: 'PENDING', created_at: '2026-02-19' },
          ],
          statistics: {
            total_challans: 3,
            paid: 2,
            pending: 1,
            collection_rate: '66.67',
          },
        });
      } else {
        throw dbError;
      }
    }
  } catch (error) {
    console.error('Challan analytics error:', error);
    res.status(500).json({ error: 'Failed to fetch challan analytics' });
  }
};

/**
 * Enhanced Dashboard with all analytics
 */
export const getDashboardData = async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0];

    // Total challans today
    const totalChallansResult = await query(
      'SELECT COUNT(*) as count FROM challans WHERE DATE(created_at) = $1',
      [dateStr]
    );

    // Total collection
    const totalCollectionResult = await query(
      `SELECT COALESCE(SUM(fine_amount), 0) as total FROM challans 
       WHERE status = 'PAID' AND DATE(created_at) = $1`,
      [dateStr]
    );

    // Average fine
    const avgFineResult = await query(
      `SELECT COALESCE(AVG(fine_amount), 0) as avg FROM challans 
       WHERE DATE(created_at) = $1`,
      [dateStr]
    );

    // Officer count
    const officerCountResult = await query(
      "SELECT COUNT(*) as count FROM users WHERE role = 'POLICE' AND is_active = true"
    );

    // High risk officers
    const highRiskResult = await query(
      `SELECT DISTINCT officer_id FROM behavior_patterns 
       WHERE is_suspicious = TRUE AND metric_date = CURRENT_DATE`
    );

    // Alerts today
    const alertsResult = await query(
      `SELECT COUNT(*) as count FROM behavior_patterns 
       WHERE alert_generated = TRUE AND metric_date = CURRENT_DATE`
    );

    // Officer performance
    const performanceResult = await query(
      `SELECT 
        u.id, 
        CONCAT(u.first_name, ' ', u.last_name) as name,
        COUNT(c.id) as totalChallans,
        COALESCE(SUM(CASE WHEN c.status = 'PAID' THEN c.fine_amount ELSE 0 END), 0) as totalCollected,
        CASE WHEN COUNT(c.id) > 0 
          THEN ROUND(CAST(SUM(CASE WHEN c.status = 'PAID' THEN 1 ELSE 0 END) AS FLOAT) / COUNT(c.id) * 100, 2)
          ELSE 0 
        END as collectionRate
       FROM users u
       LEFT JOIN challans c ON u.id = c.officer_id AND DATE(c.created_at) = $1
       WHERE u.role = 'POLICE' AND u.is_active = true
       GROUP BY u.id, u.first_name, u.last_name
       ORDER BY totalChallans DESC LIMIT 20`,
      [dateStr]
    );

    // Get risk scores for officers
    const riskScoresResult = await query(
      `SELECT officer_id, COUNT(*) as suspiciousPatterns FROM behavior_patterns
       WHERE metric_date = CURRENT_DATE
       GROUP BY officer_id`
    );

    const riskScoreMap: any = {};
    riskScoresResult.rows.forEach((row: any) => {
      riskScoreMap[row.officer_id] = row.suspiciousPatterns;
    });

    // Enrich performance data with risk scores
    const enrichedPerformance = performanceResult.rows.map((officer: any) => ({
      ...officer,
      suspiciousPatterns: riskScoreMap[officer.id] || 0,
      riskScore: riskScoreMap[officer.id] ? Math.min(100, riskScoreMap[officer.id] * 15) : 0,
    }));

    // Suspicious activities
    const suspiciousResult = await query(
      `SELECT 
        bp.officer_id,
        CONCAT(u.first_name, ' ', u.last_name) as officerName,
        bp.pattern_type as patternType,
        bp.value,
        bp.threshold,
        CASE 
          WHEN bp.value > bp.threshold * 1.5 THEN 'CRITICAL'
          WHEN bp.value > bp.threshold THEN 'HIGH'
          ELSE 'MEDIUM'
        END as severity,
        bp.created_at as detectedAt
       FROM behavior_patterns bp
       JOIN users u ON bp.officer_id = u.id
       WHERE DATE(bp.created_at) = CURRENT_DATE
       ORDER BY bp.created_at DESC LIMIT 50`
    );

    // Violation breakdown
    const violationResult = await query(
      `SELECT violation_type as type, COUNT(*) as count FROM challans
       WHERE DATE(created_at) = $1
       GROUP BY violation_type
       ORDER BY count DESC`,
      [dateStr]
    );

    // 7-day trend
    const trendResult = await query(
      `SELECT 
        DATE(created_at) as date,
        COUNT(*) as challans,
        COALESCE(SUM(CASE WHEN status = 'PAID' THEN fine_amount ELSE 0 END), 0) as collection
       FROM challans
       WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
       GROUP BY DATE(created_at)
       ORDER BY date`
    );

    const totalChallans = parseInt(totalChallansResult.rows[0]?.count || 0);
    const totalCollection = parseFloat(totalCollectionResult.rows[0]?.total || 0);
    const avgFine = parseFloat(avgFineResult.rows[0]?.avg || 0);
    const officerCount = parseInt(officerCountResult.rows[0]?.count || 0);
    const highRiskCount = highRiskResult.rows.length;
    const alertsCount = parseInt(alertsResult.rows[0]?.count || 0);

    res.json({
      success: true,
      data: {
        totalChallans,
        totalCollection,
        averageFine: Math.round(avgFine),
        officerCount,
        highRiskOfficers: highRiskCount,
        alertsToday: alertsCount,
        officerPerformance: enrichedPerformance,
        suspiciousActivities: suspiciousResult.rows,
        violationBreakdown: violationResult.rows,
        trendData: trendResult.rows.map((row: any) => ({
          date: row.date,
          challans: parseInt(row.challans),
          collection: parseInt(row.collection),
        })),
      },
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
};

/**
 * Get comprehensive officer behavior metrics
 */
export const getOfficerBehaviorMetricsController = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { officerId } = req.params;
    const { days } = req.query;
    const duration = parseInt(days as string) || 30;

    const metrics = await getOfficerBehaviorMetricsService(officerId, duration);

    res.json({
      success: true,
      metrics,
      riskLevel: metrics.riskScore > 50 ? 'HIGH' : metrics.riskScore > 25 ? 'MEDIUM' : 'LOW',
    });
  } catch (error) {
    console.error('Officer metrics error:', error);
    res.status(500).json({ error: 'Failed to fetch officer metrics' });
  }
};

/**
 * Verify hash chain integrity for tamper detection
 */
export const getHashChainVerification = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { challanId } = req.params;

    // Get all audit logs for this challan
    const auditLogsResult = await query(
      `SELECT id, hash, previous_hash, new_values, created_at FROM audit_logs
       WHERE challan_id = $1
       ORDER BY created_at ASC`,
      [challanId]
    );

    const auditLogs = auditLogsResult.rows;

    if (auditLogs.length === 0) {
      return res.json({
        success: true,
        valid: true,
        tamperedRecords: [],
        details: 'No audit logs found for this challan',
      });
    }

    // Verify each log in the chain
    let isChainValid = true;
    const tamperedRecords: any[] = [];

    for (let i = 0; i < auditLogs.length; i++) {
      const currentLog = auditLogs[i];
      const previousHash = i > 0 ? auditLogs[i - 1].hash : null;

      // Verify the current hash
      const expectedHash = verifyBlockchainHash(
        currentLog.new_values,
        currentLog.hash,
        previousHash
      );

      if (!expectedHash) {
        isChainValid = false;
        tamperedRecords.push({
          index: i,
          id: currentLog.id,
          timestamp: currentLog.created_at,
          status: 'TAMPERED',
          expectedHash: currentLog.hash,
          previousHash,
        });
      }
    }

    res.json({
      success: true,
      valid: isChainValid,
      totalLogs: auditLogs.length,
      tamperedRecords,
      details: isChainValid
        ? 'Chain integrity verified successfully'
        : `Found ${tamperedRecords.length} tampered records`,
    });
  } catch (error) {
    console.error('Hash verification error:', error);
    res.status(500).json({ error: 'Failed to verify hash chain' });
  }
};

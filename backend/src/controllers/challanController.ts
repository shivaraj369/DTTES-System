import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  createChallan,
  getChallanById,
  getChallansByOfficer,
  updateChallanStatus,
  getAuditLogsByChallan,
} from '../services/challanService';
import {
  analyzeDocumentForFraud,
  extractFraudLevel,
} from '../services/fraudDetectionService';
import {
  generateChallanPDF,
  getPDFUrl,
} from '../services/pdfService';
import {
  sendChallanNotification,
} from '../services/notificationService';
import { getVehicleByRegistration } from '../services/vehicleService';
import { query } from '../config/database';

export const createNewChallan = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const {
      registrationNumber,
      violationType,
      gpsLatitude,
      gpsLongitude,
      locationAddress,
      documentImage,
      documentType,
    } = req.body;

    // Validate input
    if (!registrationNumber || !violationType) {
      return res
        .status(400)
        .json({ error: 'Registration number and violation type are required' });
    }

    // Get vehicle
    const vehicle = await getVehicleByRegistration(registrationNumber);

    // Perform fraud detection if document is provided
    let fraudDetectionResult = {
      fraud_detected: false,
      fraud_probability: 0,
      tampering_detected: false,
      fake_seal_detected: false,
      font_inconsistency_detected: false,
      details: 'No document provided for analysis',
      confidence_score: 0,
    };

    if (documentImage && documentType) {
      fraudDetectionResult = await analyzeDocumentForFraud(
        documentImage,
        documentType
      );
    }

    // Create challan
    const challan = await createChallan({
      vehicle_id: vehicle.id,
      officer_id: req.user.id,
      station_id: req.user.stationId || '',
      violation_type: violationType,
      gps_latitude: gpsLatitude,
      gps_longitude: gpsLongitude,
      location_address: locationAddress,
      ai_fraud_score: fraudDetectionResult.fraud_probability,
      fraud_level: extractFraudLevel(fraudDetectionResult.fraud_probability),
      fraud_description: fraudDetectionResult.details,
    });

    // Store document upload information
    if (documentImage && documentType) {
      await query(
        `INSERT INTO document_uploads (
          challan_id,
          document_type,
          ai_analysis_result,
          fraud_detected,
          fraud_probability,
          tampering_detected,
          fake_seal_detected,
          font_inconsistency_detected
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          challan.id,
          documentType,
          JSON.stringify(fraudDetectionResult),
          fraudDetectionResult.fraud_detected,
          fraudDetectionResult.fraud_probability,
          fraudDetectionResult.tampering_detected,
          fraudDetectionResult.fake_seal_detected,
          fraudDetectionResult.font_inconsistency_detected,
        ]
      );
    }

    // Generate PDF challan
    const officer = await query('SELECT * FROM users WHERE id = $1', [
      req.user.id,
    ]);

    const officerName =
      `${officer.rows[0].first_name} ${officer.rows[0].last_name}`.trim();

    await generateChallanPDF({
      challan_number: challan.challan_number,
      vehicle_registration: registrationNumber,
      owner_name: vehicle.owner_name,
      owner_email: vehicle.owner_email,
      violation_type: violationType,
      fine_amount: challan.fine_amount,
      issued_date: new Date().toLocaleDateString(),
      location: locationAddress,
      officer_name: officerName,
      payment_deadline: new Date(
        new Date().getTime() + 30 * 24 * 60 * 60 * 1000
      ).toLocaleDateString(),
      ai_fraud_score: fraudDetectionResult.fraud_probability,
      fraud_level: extractFraudLevel(fraudDetectionResult.fraud_probability),
    });

    // Send notification
    if (vehicle.owner_email || vehicle.owner_phone) {
      await sendChallanNotification(
        challan.challan_number,
        vehicle.owner_email,
        vehicle.owner_phone,
        registrationNumber,
        challan.fine_amount
      );
    }

    res.status(201).json({
      success: true,
      message: 'Challan created successfully',
      challan: {
        id: challan.id,
        challan_number: challan.challan_number,
        vehicle_registration: registrationNumber,
        violation_type: violationType,
        fine_amount: challan.fine_amount,
        status: challan.status,
        fraud_score: fraudDetectionResult.fraud_probability,
        fraud_level: extractFraudLevel(fraudDetectionResult.fraud_probability),
        pdf_url: getPDFUrl(challan.challan_number),
      },
    });
  } catch (error) {
    console.error('Error creating challan:', error);
    res.status(500).json({ error: 'Failed to create challan' });
  }
};

export const getChallan = async (req: AuthRequest, res: Response) => {
  try {
    const { challanId } = req.params;

    const challan = await getChallanById(challanId);
    const auditLogs = await getAuditLogsByChallan(challanId);

    res.json({
      success: true,
      challan,
      audit_logs: auditLogs,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch challan' });
  }
};

export const getOfficerChallans = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const challans = await getChallansByOfficer(req.user.id);

    res.json({
      success: true,
      count: challans.length,
      challans,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch challans' });
  }
};

export const updateChallanStatusRoute = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { challanId } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const updatedChallan = await updateChallanStatus(
      challanId,
      status,
      req.user.id
    );

    res.json({
      success: true,
      message: 'Challan status updated',
      challan: updatedChallan,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update challan status' });
  }
};

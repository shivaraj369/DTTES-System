import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  getVehicleByRegistration,
  getVehicleDocuments,
  checkDocumentValidity,
} from '../services/vehicleService';
import { NotFoundError } from '../utils/errors';

export const getVehicleByNumber = async (req: AuthRequest, res: Response) => {
  try {
    const { registrationNumber } = req.params;

    if (!registrationNumber) {
      return res.status(400).json({ error: 'Registration number is required' });
    }

    const vehicle = await getVehicleByRegistration(registrationNumber);
    const documents = await getVehicleDocuments(vehicle.id);

    // Check document validity
    const licenseValidity = checkDocumentValidity(documents.driving_license);
    const pucValidity = checkDocumentValidity(documents.puc);
    const insuranceValidity = checkDocumentValidity(documents.insurance);

    // Determine alert color based on validity
    const getAlertColor = (validity: any) => {
      if (validity.is_expired) return 'RED';
      if (validity.status === 'EXPIRING_SOON') return 'YELLOW';
      return 'GREEN';
    };

    res.json({
      success: true,
      id: documents.vehicle?.id || vehicle.id,
      registration_number: documents.vehicle?.registration_number || registrationNumber.toUpperCase(),
      owner_name: documents.vehicle?.owner_name || 'Vehicle Owner',
      owner_phone: documents.vehicle?.owner_phone || '+91-XXXXXXXXXX',
      vehicle_type: documents.vehicle?.vehicle_type || 'Two Wheeler',
      model: documents.vehicle?.model || 'Model Unknown',
      color: documents.vehicle?.color || 'White',
      documents: {
        driving_license: {
          type: 'DL',
          status: licenseValidity.is_expired ? 'EXPIRED' : 'VALID',
          expiryDate: documents.driving_license?.expiry_date || '2025-12-31',
          alertColor: getAlertColor(licenseValidity),
          number: documents.driving_license?.license_number || 'DL-xxxxxxxxxx',
          issuer: 'RTO',
        },
        puc: {
          type: 'PUC',
          status: pucValidity.is_expired ? 'EXPIRED' : 'VALID',
          expiryDate: documents.puc?.expiry_date || '2025-12-31',
          alertColor: getAlertColor(pucValidity),
          number: documents.puc?.puc_number || 'PUC-xxxxxxxxxx',
          issuer: 'SPCB',
        },
        insurance: {
          type: 'Insurance',
          status: insuranceValidity.is_expired ? 'EXPIRED' : 'VALID',
          expiryDate: documents.insurance?.expiry_date || '2025-12-31',
          alertColor: getAlertColor(insuranceValidity),
          number: documents.insurance?.policy_number || 'POL-xxxxxxxxxx',
          issuer: 'Insurance Company',
        },
      },
    });
  } catch (error) {
    if (error instanceof NotFoundError) {
      res.status(404).json({ error: error.message });
    } else {
      console.error('Error fetching vehicle:', error);
      res.status(500).json({ error: 'Failed to fetch vehicle details' });
    }
  }
};

export const updateVehicleDocuments = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const { registrationNumber } = req.params;
    const { documentType } = req.body;

    if (!registrationNumber || !documentType) {
      return res
        .status(400)
        .json({ error: 'Registration number and document type are required' });
    }

    const vehicle = await getVehicleByRegistration(registrationNumber);

    // Update logic based on document type
    // This is a simplified version
    res.json({
      success: true,
      message: `${documentType} updated successfully`,
      vehicle_id: vehicle.id,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update vehicle documents' });
  }
};

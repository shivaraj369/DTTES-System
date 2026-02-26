import { query } from '../config/database';
import { NotFoundError } from '../utils/errors';

export interface Vehicle {
  id: string;
  registration_number: string;
  owner_name: string;
  owner_email: string;
  owner_phone: string;
  vehicle_type: string;
  model: string;
  color: string;
  status: string;
}

export interface VehicleDocuments {
  vehicle: Vehicle;
  driving_license: any;
  puc: any;
  insurance: any;
}

export const getVehicleByRegistration = async (
  registrationNumber: string
): Promise<Vehicle> => {
  const result = await query(
    'SELECT * FROM vehicles WHERE registration_number = $1',
    [registrationNumber.toUpperCase()]
  );

  if (result.rows.length === 0) {
    throw new NotFoundError('Vehicle not found');
  }

  return result.rows[0];
};

export const getVehicleDocuments = async (
  vehicleId: string
): Promise<VehicleDocuments> => {
  const vehicleResult = await query(
    'SELECT * FROM vehicles WHERE id = $1',
    [vehicleId]
  );

  if (vehicleResult.rows.length === 0) {
    throw new NotFoundError('Vehicle not found');
  }

  const [licenseResult, pucResult, insuranceResult] = await Promise.all([
    query(
      'SELECT * FROM driving_licenses WHERE vehicle_id = $1 ORDER BY created_at DESC LIMIT 1',
      [vehicleId]
    ),
    query(
      'SELECT * FROM puc_certificates WHERE vehicle_id = $1 ORDER BY created_at DESC LIMIT 1',
      [vehicleId]
    ),
    query(
      'SELECT * FROM insurance_details WHERE vehicle_id = $1 ORDER BY created_at DESC LIMIT 1',
      [vehicleId]
    ),
  ]);

  return {
    vehicle: vehicleResult.rows[0],
    driving_license: licenseResult.rows[0] || null,
    puc: pucResult.rows[0] || null,
    insurance: insuranceResult.rows[0] || null,
  };
};

export const checkDocumentValidity = (doc: any): {
  status: string;
  days_remaining: number;
  is_expired: boolean;
} => {
  if (!doc) {
    return {
      status: 'INVALID',
      days_remaining: -1,
      is_expired: true,
    };
  }

  const today = new Date();
  const expiryDate = new Date(doc.expiry_date);
  const daysRemaining = Math.ceil(
    (expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysRemaining < 0) {
    return {
      status: 'EXPIRED',
      days_remaining: daysRemaining,
      is_expired: true,
    };
  } else if (daysRemaining < 30) {
    return {
      status: 'EXPIRING_SOON',
      days_remaining: daysRemaining,
      is_expired: false,
    };
  }

  return {
    status: 'VALID',
    days_remaining: daysRemaining,
    is_expired: false,
  };
};

export const updateVehicleStatus = async (
  vehicleId: string,
  status: string
): Promise<void> => {
  await query(
    'UPDATE vehicles SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
    [status, vehicleId]
  );
};

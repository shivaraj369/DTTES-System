import { query } from '../config/database';
import {
  generateChallanNumber,
  calculateFineAmount,
} from '../utils/helpers';
import {
  generateBlockchainHash,
} from '../utils/crypto';

export interface ChallanData {
  vehicle_id: string;
  officer_id: string;
  station_id: string;
  violation_type: string;
  gps_latitude: number;
  gps_longitude: number;
  location_address: string;
  ai_fraud_score?: number;
  fraud_level?: string;
  fraud_description?: string;
}

export const createChallan = async (challanData: ChallanData): Promise<any> => {
  const challanNumber = generateChallanNumber();
  const fineAmount = calculateFineAmount(challanData.violation_type);
  const paymentDeadline = new Date();
  paymentDeadline.setDate(paymentDeadline.getDate() + 30); // 30 days to pay

  // Get the previous challan's hash for chaining
  const previousChallanResult = await query(
    'SELECT hash FROM challans ORDER BY created_at DESC LIMIT 1'
  );
  const previousHash = previousChallanResult.rows.length > 0 
    ? previousChallanResult.rows[0].hash 
    : null;

  // Create the challan data object for hashing
  const challanForHash = {
    challan_number: challanNumber,
    vehicle_id: challanData.vehicle_id,
    officer_id: challanData.officer_id,
    station_id: challanData.station_id,
    violation_type: challanData.violation_type,
    fine_amount: fineAmount,
    gps_latitude: challanData.gps_latitude,
    gps_longitude: challanData.gps_longitude,
    location_address: challanData.location_address,
    timestamp: new Date().toISOString(),
  };

  // Generate hash for this challan (includes previous hash in chain)
  const currentHash = generateBlockchainHash(challanForHash, previousHash);

  const result = await query(
    `INSERT INTO challans (
      challan_number,
      vehicle_id,
      officer_id,
      station_id,
      violation_type,
      fine_amount,
      gps_latitude,
      gps_longitude,
      location_address,
      payment_deadline,
      ai_fraud_score,
      fraud_level,
      fraud_description,
      hash,
      previous_hash,
      status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
    RETURNING *`,
    [
      challanNumber,
      challanData.vehicle_id,
      challanData.officer_id,
      challanData.station_id,
      challanData.violation_type,
      fineAmount,
      challanData.gps_latitude,
      challanData.gps_longitude,
      challanData.location_address,
      paymentDeadline,
      challanData.ai_fraud_score || 0,
      challanData.fraud_level || 'LOW',
      challanData.fraud_description || null,
      currentHash,
      previousHash,
      'ISSUED',
    ]
  );

  // Create immutable audit log entry with hash chaining
  await createAuditLog({
    challan_id: result.rows[0].id,
    user_id: challanData.officer_id,
    action: 'CREATE',
    entity_type: 'CHALLAN',
    entity_id: result.rows[0].id,
    new_values: result.rows[0],
    description: `Challan ${challanNumber} created for vehicle ${challanData.vehicle_id}`,
  });

  return result.rows[0];
};

export const getChallanById = async (challanId: string): Promise<any> => {
  const result = await query(
    'SELECT * FROM challans WHERE id = $1',
    [challanId]
  );

  if (result.rows.length === 0) {
    throw new Error('Challan not found');
  }

  return result.rows[0];
};

export const getChallansByOfficer = async (officerId: string): Promise<any[]> => {
  const result = await query(
    'SELECT * FROM challans WHERE officer_id = $1 ORDER BY created_at DESC',
    [officerId]
  );

  return result.rows;
};

export const getChallansByVehicle = async (vehicleId: string): Promise<any[]> => {
  const result = await query(
    'SELECT * FROM challans WHERE vehicle_id = $1 ORDER BY created_at DESC',
    [vehicleId]
  );

  return result.rows;
};

export const updateChallanStatus = async (
  challanId: string,
  status: string,
  userId: string
): Promise<any> => {
  const challan = await getChallanById(challanId);

  const result = await query(
    'UPDATE challans SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
    [status, challanId]
  );

  // Log the status change
  await createAuditLog({
    challan_id: challanId,
    user_id: userId,
    action: 'UPDATE',
    entity_type: 'CHALLAN',
    entity_id: challanId,
    old_values: { status: challan.status },
    new_values: { status },
    description: `Challan status updated to ${status}`,
  });

  return result.rows[0];
};

export interface AuditLogData {
  challan_id?: string;
  user_id?: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  old_values?: any;
  new_values?: any;
  description?: string;
  ip_address?: string;
  user_agent?: string;
}

export const createAuditLog = async (data: AuditLogData): Promise<void> => {
  // Get the previous audit log's hash for chaining
  const previousLogResult = await query(
    'SELECT hash FROM audit_logs ORDER BY created_at DESC LIMIT 1'
  );
  const previousHash = previousLogResult.rows.length > 0 
    ? previousLogResult.rows[0].hash 
    : null;

  // Create the audit log data object for hashing
  const auditForHash = {
    challan_id: data.challan_id,
    user_id: data.user_id,
    action: data.action,
    entity_type: data.entity_type,
    entity_id: data.entity_id,
    old_values: data.old_values,
    new_values: data.new_values,
    description: data.description,
    ip_address: data.ip_address,
    user_agent: data.user_agent,
    timestamp: new Date().toISOString(),
  };

  // Generate hash for this audit log (includes previous hash in chain)
  const currentHash = generateBlockchainHash(auditForHash, previousHash);

  await query(
    `INSERT INTO audit_logs (
      challan_id,
      user_id,
      action,
      entity_type,
      entity_id,
      old_values,
      new_values,
      description,
      ip_address,
      user_agent,
      hash,
      previous_hash,
      hash_verified
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      data.challan_id || null,
      data.user_id || null,
      data.action,
      data.entity_type || null,
      data.entity_id || null,
      data.old_values ? JSON.stringify(data.old_values) : null,
      data.new_values ? JSON.stringify(data.new_values) : null,
      data.description || null,
      data.ip_address || null,
      data.user_agent || null,
      currentHash,
      previousHash,
      true, // Hash is verified on creation
    ]
  );
};

export const getAuditLogsByChallan = async (challanId: string): Promise<any[]> => {
  const result = await query(
    'SELECT * FROM audit_logs WHERE challan_id = $1 ORDER BY created_at ASC',
    [challanId]
  );

  return result.rows;
};

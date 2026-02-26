import moment from 'moment';
import { v4 as uuidv4 } from 'uuid';

export const generateId = (): string => uuidv4();

export const generateChallanNumber = (): string => {
  const timestamp = moment().format('YYMMDDHHmmss');
  const random = Math.random().toString(36).substr(2, 5).toUpperCase();
  return `CHAL-${timestamp}-${random}`;
};

export const getCurrentTimestamp = (): string => {
  return moment().format('YYYY-MM-DD HH:mm:ss');
};

export const getISO8601Timestamp = (): string => {
  return moment().toISOString();
};

export const calculateFineAmount = (violationType: string): number => {
  const fineMap: { [key: string]: number } = {
    EXPIRED_DL: 5000,
    EXPIRED_PUC: 10000,
    EXPIRED_INSURANCE: 1000,
    EXPIRED_DRIVING_LICENSE: 5000,
    NO_LICENSE: 5000,
    NO_PUC: 3000,
    NO_INSURANCE: 2500,
    NO_HELMET: 1000,
    OVERSPEEDING: 1500,
    PARKING_VIOLATION: 500,
    SIGNAL_VIOLATION: 2000,
    TRAFFIC_SIGNAL_VIOLATION: 2000,
    MODIFIED_VEHICLE: 10000,
    FRAUD_DETECTED: 30000,
    DRUNK_DRIVING: 10000,
    RASH_DRIVING: 10000,
    TRIPLE_RIDING: 2000,
    IMPROPER_LANE: 500,
    HORN_VIOLATION: 500,
    LIGHTS_VIOLATION: 1000,
  };
  
  const upperCaseType = violationType.toUpperCase().replace(/\s+/g, '_');
  return fineMap[upperCaseType] || 1000;
};

/**
 * Legal Traffic Violation Fine Calculation Engine
 * Based on Indian Road Traffic Regulations 2023
 * Automatically calculates fines based on violation type and document expiry days
 */
export interface FineCalculationResult {
  baseAmount: number;
  penaltyAmount: number;
  totalFine: number;
  description: string;
}

export const calculateDetailedFine = (
  violationType: string,
  expiryDaysOverdue?: number
): FineCalculationResult => {
  const violationType_upper = violationType.toUpperCase().replace(/\s+/g, '_');

  // Base fine amounts (in INR) - Legal compliance
  const baseFineMap: { [key: string]: number } = {
    EXPIRED_DL: 5000,
    EXPIRED_PUC: 10000,
    EXPIRED_INSURANCE: 1000,
    EXPIRED_DRIVING_LICENSE: 5000,
    NO_LICENSE: 5000,
    NO_PUC: 3000,
    NO_INSURANCE: 2500,
    NO_HELMET: 1000,
    OVERSPEEDING: 1500,
    PARKING_VIOLATION: 500,
    SIGNAL_VIOLATION: 2000,
    TRAFFIC_SIGNAL_VIOLATION: 2000,
    MODIFIED_VEHICLE: 10000,
    FRAUD_DETECTED: 30000,
    DRUNK_DRIVING: 10000,
    RASH_DRIVING: 10000,
    TRIPLE_RIDING: 2000,
    IMPROPER_LANE: 500,
    HORN_VIOLATION: 500,
    LIGHTS_VIOLATION: 1000,
  };

  const baseFine = baseFineMap[violationType_upper] || 1000;

  // Calculate penalty multiplier based on days overdue
  let penaltyMultiplier = 1;
  let penaltyAmount = 0;

  if (expiryDaysOverdue && expiryDaysOverdue > 0) {
    if (expiryDaysOverdue > 730) {
      penaltyMultiplier = 2.5;
      penaltyAmount = baseFine * 1.5;
    } else if (expiryDaysOverdue > 365) {
      penaltyMultiplier = 2.0;
      penaltyAmount = baseFine * 1.0;
    } else if (expiryDaysOverdue > 180) {
      penaltyMultiplier = 1.5;
      penaltyAmount = baseFine * 0.5;
    } else if (expiryDaysOverdue > 30) {
      penaltyMultiplier = 1.2;
      penaltyAmount = baseFine * 0.2;
    }
  }

  const totalFine = Math.round(baseFine * penaltyMultiplier + penaltyAmount);

  const descriptions: { [key: string]: string } = {
    EXPIRED_DL: 'Driving with expired license',
    EXPIRED_DRIVING_LICENSE: 'Driving with expired license',
    EXPIRED_PUC: 'Driving vehicle with expired PUC certificate',
    EXPIRED_INSURANCE: 'Driving without valid insurance',
    NO_HELMET: 'Two-wheeler rider without helmet',
    NO_LICENSE: 'Driving without license',
    NO_PUC: 'No PUC certificate',
    NO_INSURANCE: 'No vehicle insurance',
    OVERSPEEDING: 'Driving at excessive speed',
    PARKING_VIOLATION: 'Illegal parking',
    SIGNAL_VIOLATION: 'Red light crossing',
    TRAFFIC_SIGNAL_VIOLATION: 'Traffic signal violation',
    MODIFIED_VEHICLE: 'Unauthorized vehicle modification',
    FRAUD_DETECTED: 'Document fraud/tampering detected',
    DRUNK_DRIVING: 'Driving under influence',
    RASH_DRIVING: 'Rash or negligent driving',
    TRIPLE_RIDING: 'Three people on two-wheeler',
    IMPROPER_LANE: 'Improper lane usage',
    HORN_VIOLATION: 'Improper use of horn',
    LIGHTS_VIOLATION: 'Vehicle lights violation',
  };

  return {
    baseAmount: baseFine,
    penaltyAmount,
    totalFine,
    description: descriptions[violationType_upper] || violationType,
  };
};

/**
 * Calculate fine based on document status
 */
export const calculateFineFromDocumentStatus = (
  documents: {
    driving_license?: { status: string; expiry_date: string };
    puc?: { status: string; expiry_date: string };
    insurance?: { status: string; expiry_date: string };
  }
): { violations: string[]; totalFine: number; fineBreakdown: FineCalculationResult[] } => {
  const violations: string[] = [];
  const fineBreakdown: FineCalculationResult[] = [];
  let totalFine = 0;

  const today = moment();

  if (documents.driving_license && documents.driving_license.status === 'EXPIRED') {
    const expiryDate = moment(documents.driving_license.expiry_date);
    const daysOverdue = today.diff(expiryDate, 'days');
    const fine = calculateDetailedFine('EXPIRED_DL', daysOverdue);
    violations.push('EXPIRED_DL');
    fineBreakdown.push(fine);
    totalFine += fine.totalFine;
  }

  if (documents.puc && documents.puc.status === 'EXPIRED') {
    const expiryDate = moment(documents.puc.expiry_date);
    const daysOverdue = today.diff(expiryDate, 'days');
    const fine = calculateDetailedFine('EXPIRED_PUC', daysOverdue);
    violations.push('EXPIRED_PUC');
    fineBreakdown.push(fine);
    totalFine += fine.totalFine;
  }

  if (documents.insurance && documents.insurance.status === 'EXPIRED') {
    const expiryDate = moment(documents.insurance.expiry_date);
    const daysOverdue = today.diff(expiryDate, 'days');
    const fine = calculateDetailedFine('EXPIRED_INSURANCE', daysOverdue);
    violations.push('EXPIRED_INSURANCE');
    fineBreakdown.push(fine);
    totalFine += fine.totalFine;
  }

  return {
    violations,
    totalFine,
    fineBreakdown,
  };
};

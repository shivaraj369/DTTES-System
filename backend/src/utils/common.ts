/**
 * DTTES System - Utility Functions
 * Common helper functions used across the application
 */

import crypto from 'crypto';
import moment from 'moment';

/**
 * Generate a random hash for document verification
 */
export const generateDocumentHash = (data: string): string => {
  return crypto.createHash('sha256').update(data).digest('hex');
};

/**
 * Validate Indian vehicle registration number format
 */
export const isValidIndianRegistration = (registration: string): boolean => {
  const pattern = /^[A-Z]{2}[-]?\d{2}[A-Z]{2}[-]?\d{4}$/;
  return pattern.test(registration.toUpperCase());
};

/**
 * Calculate fine amount with surcharge if payment is late
 */
export const calculateFineWithSurcharge = (
  baseFine: number,
  daysLate: number
): { baseFine: number; surcharge: number; total: number } => {
  if (daysLate <= 0) {
    return { baseFine, surcharge: 0, total: baseFine };
  }

  // 10% surcharge per week after deadline
  const surchargePercentage = Math.ceil(daysLate / 7) * 10;
  const surcharge = (baseFine * surchargePercentage) / 100;

  return {
    baseFine,
    surcharge: Math.min(surcharge, baseFine), // Max surcharge = base fine
    total: baseFine + Math.min(surcharge, baseFine),
  };
};

/**
 * Extract metadata from image buffer
 */
export const getImageMetadata = (
  buffer: Buffer
): { width?: number; height?: number; format?: string } => {
  // Simple check - in production use 'sharp' library
  const formats: { [key: string]: string } = {
    FFD8FF: 'jpeg',
    '89504E47': 'png',
    '47494638': 'gif',
  };

  const hex = buffer.toString('hex', 0, 4).toUpperCase();
  let format = 'unknown';

  for (const [sig, fmt] of Object.entries(formats)) {
    if (hex.startsWith(sig)) {
      format = fmt;
      break;
    }
  }

  return { format };
};

/**
 * Generate report filename with timestamp
 */
export const generateReportFilename = (reportType: string): string => {
  const timestamp = moment().format('YYYYMMDD_HHmmss');
  return `${reportType}_${timestamp}.pdf`;
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
};

/**
 * Validate phone number format
 */
export const isValidPhoneNumber = (phone: string): boolean => {
  const pattern = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
  return pattern.test(phone);
};

/**
 * Convert base64 image to Buffer
 */
export const base64ToBuffer = (base64String: string): Buffer => {
  return Buffer.from(base64String, 'base64');
};

/**
 * Convert Buffer to base64 string
 */
export const bufferToBase64 = (buffer: Buffer): string => {
  return buffer.toString('base64');
};

/**
 * Calculate days until expiry
 */
export const daysUntilExpiry = (expiryDate: Date): number => {
  const today = new Date();
  const diffTime = expiryDate.getTime() - today.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

/**
 * Format currency in INR
 */
export const formatINR = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

/**
 * Generate summary statistics from challans array
 */
export const generateStatistics = (
  challans: any[]
): {
  totalChallans: number;
  totalFine: number;
  averageFine: number;
  paidChallans: number;
  collectionRate: number;
} => {
  const totalChallans = challans.length;
  const totalFine = challans.reduce((sum, c) => sum + c.fine_amount, 0);
  const paidChallans = challans.filter((c) => c.status === 'PAID').length;

  return {
    totalChallans,
    totalFine,
    averageFine: totalChallans > 0 ? totalFine / totalChallans : 0,
    paidChallans,
    collectionRate: totalChallans > 0 ? (paidChallans / totalChallans) * 100 : 0,
  };
};

export default {
  generateDocumentHash,
  isValidIndianRegistration,
  calculateFineWithSurcharge,
  getImageMetadata,
  generateReportFilename,
  isValidEmail,
  isValidPhoneNumber,
  base64ToBuffer,
  bufferToBase64,
  daysUntilExpiry,
  formatINR,
  generateStatistics,
};

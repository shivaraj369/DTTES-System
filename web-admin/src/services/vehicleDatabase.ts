/**
 * VEHICLE DATABASE SERVICE
 * Manages 5 sample vehicles with auto-fine generation
 */

export interface VehicleRecord {
  id: string;
  registration: string;
  owner: string;
  phone: string;
  model: string;
  color: string;
  documentStatus: 'VALID' | 'EXPIRED' | 'MISSING';
}

export interface ViolationType {
  code: string;
  name: string;
  baseFine: number;
  description: string;
}

// Pre-loaded vehicle database
export const vehicleDatabase: VehicleRecord[] = [
  {
    id: 'V001',
    registration: 'DL01AB1234',
    owner: 'Rajesh Kumar',
    phone: '9876543210',
    model: 'Hyundai i20',
    color: 'Silver',
    documentStatus: 'VALID'
  },
  {
    id: 'V002',
    registration: 'MH02CD5678',
    owner: 'Priya Singh',
    phone: '9765432109',
    model: 'Maruti Swift',
    color: 'Red',
    documentStatus: 'EXPIRED'
  },
  {
    id: 'V003',
    registration: 'KA03EF9012',
    owner: 'Amit Patel',
    phone: '9654321098',
    model: 'Tata Nexon',
    color: 'Black',
    documentStatus: 'VALID'
  },
  {
    id: 'V004',
    registration: 'TN04GH3456',
    owner: 'Lakshmi Reddy',
    phone: '9543210987',
    model: 'Honda City',
    color: 'White',
    documentStatus: 'VALID'
  },
  {
    id: 'V005',
    registration: 'UP05IJ7890',
    owner: 'Vikram Sharma',
    phone: '9432109876',
    model: 'Toyota Fortuner',
    color: 'Bronze',
    documentStatus: 'MISSING'
  }
];

// Traffic violation types with auto-generated fines
export const violationTypes: ViolationType[] = [
  {
    code: 'SPEED',
    name: 'Over Speeding',
    baseFine: 500,
    description: 'Driving above speed limit'
  },
  {
    code: 'NO_HELMET',
    name: 'No Helmet',
    baseFine: 1000,
    description: 'Two-wheeler driver without helmet'
  },
  {
    code: 'MOBILE',
    name: 'Mobile Usage',
    baseFine: 1000,
    description: 'Using mobile phone while driving'
  },
  {
    code: 'NO_SEATBELT',
    name: 'No Seatbelt',
    baseFine: 1000,
    description: 'Not wearing seatbelt'
  },
  {
    code: 'EXPIRED_DOC',
    name: 'Expired Documents',
    baseFine: 1500,
    description: 'Driving with expired DL/RC/Insurance'
  },
  {
    code: 'WRONG_SIDE',
    name: 'Wrong Side Driving',
    baseFine: 1000,
    description: 'Driving on wrong side of road'
  },
  {
    code: 'RED_LIGHT',
    name: 'Red Light Violation',
    baseFine: 1000,
    description: 'Crossing red light signal'
  },
  {
    code: 'NO_PARKING',
    name: 'Illegal Parking',
    baseFine: 500,
    description: 'Parking in restricted area'
  }
];

/**
 * Search vehicle by registration number
 */
export const searchVehicle = (registration: string): VehicleRecord | null => {
  const normalized = registration.toUpperCase().replace(/\s+/g, '');
  const vehicle = vehicleDatabase.find(v => v.registration.replace(/\s+/g, '') === normalized);
  return vehicle || null;
};

/**
 * Get vehicle by ID
 */
export const getVehicleById = (id: string): VehicleRecord | null => {
  return vehicleDatabase.find(v => v.id === id) || null;
};

/**
 * Auto-calculate fine amount based on violations
 */
export const calculateFine = (violations: ViolationType[], documentStatus: 'VALID' | 'EXPIRED' | 'MISSING'): number => {
  let totalFine = 0;

  // Add base fines for each violation
  violations.forEach(violation => {
    totalFine += violation.baseFine;
  });

  // Additional charges for document issues
  if (documentStatus === 'EXPIRED') {
    totalFine += 500; // Additional penalty
  } else if (documentStatus === 'MISSING') {
    totalFine += 2000; // Heavy penalty
  }

  return totalFine;
};

/**
 * Get violation details
 */
export const getViolationByCode = (code: string): ViolationType | null => {
  return violationTypes.find(v => v.code === code) || null;
};

/**
 * Get all available violation types
 */
export const getAllViolations = (): ViolationType[] => {
  return violationTypes;
};

/**
 * Generate challan summary
 */
export interface ChallanSummary {
  challanNumber: string;
  vehicleReg: string;
  ownerName: string;
  violations: ViolationType[];
  baseFine: number;
  documentPenalty: number;
  totalFine: number;
  timestamp: string;
  location: string;
}

export const generateChallan = (
  vehicle: VehicleRecord,
  violations: ViolationType[],
  location: string
): ChallanSummary => {
  const baseFine = violations.reduce((sum, v) => sum + v.baseFine, 0);
  const documentPenalty = vehicle.documentStatus === 'EXPIRED' ? 500 : vehicle.documentStatus === 'MISSING' ? 2000 : 0;
  const totalFine = baseFine + documentPenalty;

  return {
    challanNumber: `CH${Date.now().toString().slice(-8)}`,
    vehicleReg: vehicle.registration,
    ownerName: vehicle.owner,
    violations,
    baseFine,
    documentPenalty,
    totalFine,
    timestamp: new Date().toISOString(),
    location
  };
};

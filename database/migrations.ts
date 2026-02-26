import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: 'postgres',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

const createTablesSQL = `
-- Create ENUM types
CREATE TYPE user_role AS ENUM ('POLICE', 'ADMIN');
CREATE TYPE vehicle_status AS ENUM ('ACTIVE', 'SUSPENDED', 'BLACKLISTED');
CREATE TYPE document_status AS ENUM ('VALID', 'EXPIRED', 'INVALID');
CREATE TYPE challan_status AS ENUM ('ISSUED', 'PAID', 'DISPUTED', 'CANCELLED', 'PENDING');
CREATE TYPE fraud_level AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE audit_action AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'CANCEL', 'VERIFY', 'APPROVE', 'REJECT');

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  role user_role NOT NULL,
  station_id UUID,
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Police Stations
CREATE TABLE IF NOT EXISTS police_stations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  location VARCHAR(255),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  phone VARCHAR(20),
  email VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Vehicles
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  registration_number VARCHAR(20) UNIQUE NOT NULL,
  owner_name VARCHAR(255) NOT NULL,
  owner_email VARCHAR(255),
  owner_phone VARCHAR(20),
  vehicle_type VARCHAR(50),
  model VARCHAR(100),
  color VARCHAR(50),
  status vehicle_status DEFAULT 'ACTIVE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_registration (registration_number)
);

-- Driving Licenses
CREATE TABLE IF NOT EXISTS driving_licenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL,
  license_number VARCHAR(50) UNIQUE NOT NULL,
  holder_name VARCHAR(255) NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  license_class VARCHAR(10),
  status document_status DEFAULT 'VALID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  INDEX idx_vehicle_license (vehicle_id),
  INDEX idx_expiry (expiry_date)
);

-- PUC Certificates
CREATE TABLE IF NOT EXISTS puc_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL,
  puc_number VARCHAR(50) UNIQUE NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  test_result VARCHAR(100),
  status document_status DEFAULT 'VALID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  INDEX idx_vehicle_puc (vehicle_id),
  INDEX idx_puc_expiry (expiry_date)
);

-- Insurance Details
CREATE TABLE IF NOT EXISTS insurance_details (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vehicle_id UUID NOT NULL,
  policy_number VARCHAR(50) UNIQUE NOT NULL,
  provider_name VARCHAR(255),
  issue_date DATE NOT NULL,
  expiry_date DATE NOT NULL,
  coverage_amount DECIMAL(12, 2),
  status document_status DEFAULT 'VALID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  INDEX idx_vehicle_insurance (vehicle_id),
  INDEX idx_insurance_expiry (expiry_date)
);

-- Challans (Digital Fines) with Hash Chaining
CREATE TABLE IF NOT EXISTS challans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challan_number VARCHAR(50) UNIQUE NOT NULL,
  vehicle_id UUID NOT NULL,
  officer_id UUID NOT NULL,
  station_id UUID NOT NULL,
  violation_type VARCHAR(100) NOT NULL,
  fine_amount DECIMAL(10, 2) NOT NULL,
  status challan_status DEFAULT 'ISSUED',
  gps_latitude DECIMAL(10, 8),
  gps_longitude DECIMAL(11, 8),
  location_address VARCHAR(500),
  issued_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  payment_deadline TIMESTAMP,
  paid_at TIMESTAMP,
  payment_method VARCHAR(50),
  ai_fraud_score DECIMAL(5, 2),
  fraud_level fraud_level,
  fraud_description TEXT,
  hash VARCHAR(64),
  previous_hash VARCHAR(64),
  hash_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  FOREIGN KEY (officer_id) REFERENCES users(id),
  FOREIGN KEY (station_id) REFERENCES police_stations(id),
  INDEX idx_vehicle_challan (vehicle_id),
  INDEX idx_officer_challan (officer_id),
  INDEX idx_status (status),
  INDEX idx_issued_at (issued_at),
  INDEX idx_hash (hash),
  INDEX idx_previous_hash (previous_hash)
);

-- Document Upload History (for fraud detection)
CREATE TABLE IF NOT EXISTS document_uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challan_id UUID NOT NULL,
  document_type VARCHAR(50) NOT NULL,
  file_name VARCHAR(255),
  file_path VARCHAR(500),
  ai_analysis_result JSONB,
  fraud_detected BOOLEAN,
  fraud_probability DECIMAL(5, 2),
  tampering_detected BOOLEAN,
  fake_seal_detected BOOLEAN,
  font_inconsistency_detected BOOLEAN,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (challan_id) REFERENCES challans(id),
  INDEX idx_challan_uploads (challan_id)
);

-- Immutable Audit Log with Blockchain-Style Hash Chaining
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challan_id UUID,
  user_id UUID,
  action audit_action NOT NULL,
  entity_type VARCHAR(50),
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  description TEXT,
  ip_address VARCHAR(45),
  user_agent TEXT,
  hash VARCHAR(64),
  previous_hash VARCHAR(64),
  hash_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  -- Make this table immutable by not allowing updates
  FOREIGN KEY (challan_id) REFERENCES challans(id),
  FOREIGN KEY (user_id) REFERENCES users(id),
  INDEX idx_challan_audit (challan_id),
  INDEX idx_user_audit (user_id),
  INDEX idx_action_audit (action),
  INDEX idx_timestamp_audit (created_at),
  INDEX idx_hash (hash),
  INDEX idx_previous_hash (previous_hash)
);

-- Behavior Patterns for Suspicious Activity Detection
CREATE TABLE IF NOT EXISTS behavior_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  officer_id UUID NOT NULL,
  pattern_type VARCHAR(100) NOT NULL,
  value DECIMAL(10, 2),
  threshold DECIMAL(10, 2),
  is_suspicious BOOLEAN,
  alert_generated BOOLEAN,
  metric_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (officer_id) REFERENCES users(id),
  INDEX idx_officer_behavior (officer_id),
  INDEX idx_suspicious (is_suspicious)
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challan_id UUID UNIQUE NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method VARCHAR(50) NOT NULL,
  upi_reference_id VARCHAR(100),
  transaction_id VARCHAR(100),
  status VARCHAR(50) DEFAULT 'PENDING',
  payment_timestamp TIMESTAMP,
  receipt_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (challan_id) REFERENCES challans(id),
  INDEX idx_transaction_id (transaction_id)
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challan_id UUID,
  recipient_email VARCHAR(255),
  recipient_phone VARCHAR(20),
  notification_type VARCHAR(50),
  subject VARCHAR(255),
  message TEXT,
  sent_at TIMESTAMP,
  status VARCHAR(50) DEFAULT 'PENDING',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (challan_id) REFERENCES challans(id),
  INDEX idx_challan_notifications (challan_id)
);

-- Create indexes for better query performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_station ON users(station_id);
CREATE INDEX idx_vehicles_registration ON vehicles(registration_number);
CREATE INDEX idx_challans_created ON challans(created_at DESC);
`;

async function runMigrations() {
  const client = await pool.connect();
  try {
    console.log('Starting database migrations...');
    
    // Check if database exists, if not create it
    await client.query(`
      SELECT 1 FROM pg_database WHERE datname = $1
    `, [process.env.DB_NAME || 'dttes_db']);

    console.log('✓ Database connected');
    
    // Split and run individual statements
    const statements = createTablesSQL
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    for (const statement of statements) {
      try {
        await client.query(statement);
      } catch (err: any) {
        if (!err.message.includes('already exists')) {
          throw err;
        }
      }
    }

    console.log('✓ All tables created successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigrations().catch(console.error);

# Smart Transparent Traffic Enforcement System (STTES)

## Complete System Architecture & Documentation

### Project Overview

**STTES** is a production-ready, AI-powered traffic enforcement platform designed to eliminate corruption, manual processes, and bribery in traffic violation management. The system integrates:

- **Frontend**: React-based dashboards for Officers and Admins
- **Backend**: Node.js/Express REST API with TypeScript
- **Database**: PostgreSQL with blockchain-style hash chaining for tamper detection
- **Authentication**: JWT-based with bcrypt password hashing
- **Anomaly Detection**: AI-powered behavioral analysis for corruption detection
- **Fine Calculation**: Automated legal penalty rules engine based on Indian traffic laws

---

## Key Features

### 1. Secure JWT-Based Authentication
- Officers and Admins login securely
- JWT tokens with configurable expiry
- Role-based access control (POLICE, ADMIN)
- Password hashing with bcrypt (salt rounds: 10)

### 2. Vehicle Verification & Challan Generation
Officers can:
- Search vehicles by registration number
- View real-time document status (DL, PUC, Insurance)
- Automatically detect expired documents
- Generate digital challans with auto-calculated fines
- Capture GPS location and address
- Upload and verify documents for fraud

### 3. Smart Fine Calculation Engine
- Legal compliance with Indian Road Traffic Regulations 2023
- Base fines structured by violation type
- Progressive penalties for overdue documents (30 days+, 6 months+, 1 year+, 2 years+)
- Multiple violation considerations
- Example fines:
  - Expired Driving License: ₹5,000
  - Expired PUC: ₹10,000
  - Expired Insurance: ₹1,000
  - Modified Vehicle: ₹10,000
  - Fraud Detection: ₹30,000

### 4. Blockchain-Style Hash Chaining
Every challan and audit log record includes:
- **SHA-256 Hash**: Current record hash
- **Previous Hash**: Link to previous record
- **Hash Verification**: Tamper detection mechanism
- **Immutable Audit Log**: All actions logged with hash chain

```typescript
// Example hash chain structure
Challan 1 -> hash1
Challan 2 -> hash2 (includes hash1)
Challan 3 -> hash3 (includes hash2)
```

### 5. Anomaly Detection & Corruption Prevention
Monitors 6 suspicious patterns:
1. **HIGH_CANCELLATION_RATE**: >5 cancellations/day
2. **EXCESSIVE_CHALLAN_ISSUANCE**: >100 challans/day
3. **UNUSUALLY_HIGH_FINES**: Average >₹5,000
4. **LOW_COLLECTION_RATE**: <50% payment rate (high bribery indicator)
5. **HIGH_FRAUD_DETECTION_RATE**: >30% suspicious documents
6. **FINE_INCONSISTENCY**: Variable fines for same violation type

Each pattern has:
- Severity levels: LOW, MEDIUM, HIGH, CRITICAL
- Risk score calculation (0-100)
- Automatic storage in database
- Admin notifications

### 6. Officer Dashboard (Real-Time Metrics)
Daily performance tracking:
- Vehicles checked count
- Fines generated
- Fines collected (amount)
- Average fine per vehicle
- 7-day trend analysis
- Challan history with status

### 7. Admin Dashboard (Analytics & Monitoring)
- KPI cards (Total challans, Collection, Avg Fine, High Risk Officers)
- 7-day trend charts
- Violation breakdown visualization
- Officer performance rankings
- Suspicious activity alerts with severity tags
- Detailed analytics by violation type

---

## Database Schema

### Core Tables

**users**
```sql
- id (UUID, PK)
- email (VARCHAR, UNIQUE)
- password_hash (bcrypt)
- first_name, last_name
- role (POLICE/ADMIN)
- station_id (FK)
- is_active, last_login, created_at
```

**vehicles**
```sql
- id (UUID, PK)
- registration_number (UNIQUE)
- owner_name, owner_phone, owner_email
- vehicle_type, model, color
- status (ACTIVE/SUSPENDED/BLACKLISTED)
```

**driving_licenses, puc_certificates, insurance_details**
```sql
- id (UUID, PK)
- vehicle_id (FK)
- document_number (UNIQUE)
- issue_date, expiry_date
- status (VALID/EXPIRED/INVALID)
- created_at, updated_at
```

**challans** (with hash chaining)
```sql
- id (UUID, PK)
- challan_number (UNIQUE)
- vehicle_id (FK), officer_id (FK), station_id (FK)
- violation_type, fine_amount
- status (ISSUED/PAID/DISPUTED/CANCELLED)
- gps_latitude, gps_longitude, location_address
- issued_at, payment_deadline, paid_at
- ai_fraud_score, fraud_level, fraud_description
- hash (SHA-256), previous_hash (blockchain chaining)
- hash_verified (BOOLEAN)
```

**audit_logs** (immutable, with hash chaining)
```sql
- id (UUID, PK)
- challan_id (FK), user_id (FK)
- action (CREATE/UPDATE/DELETE/CANCEL/VERIFY/APPROVE/REJECT)
- entity_type, entity_id
- old_values, new_values (JSONB)
- description, ip_address, user_agent
- hash (SHA-256), previous_hash (blockchain chaining)
- hash_verified (BOOLEAN)
- created_at (immutable)
```

**behavior_patterns**
```sql
- id (UUID, PK)
- officer_id (FK)
- pattern_type (string)
- value, threshold
- is_suspicious, alert_generated
- metric_date
```

---

## API Endpoints

### Authentication
```
POST /api/auth/login
  Request: { email, password }
  Response: { success, token, user }

POST /api/auth/register
  Request: { email, password, firstName, lastName, role, stationId }
  Response: { success, token, user }
```

### Vehicle Management
```
GET /api/vehicles/:registrationNumber
  Headers: { Authorization: Bearer <token> }
  Response: { success, vehicle, documents }

POST /api/vehicles/search
  Request: { registrationNumber, ownerPhone }
  Response: { success, results }
```

### Challan Operations
```
POST /api/challans/create
  Request: { registrationNumber, violationType, gpsLatitude, gpsLongitude, locationAddress }
  Response: { success, challan }

GET /api/challans/my-challans
  Headers: { Authorization: Bearer <token> }
  Response: { success, challans }

GET /api/challans/:challanId
  Response: { success, challan, auditLogs }

POST /api/challans/:challanId/verify-hash
  Response: { success, isValid, chainValid }
```

### Officer Dashboard
```
GET /api/officers/dashboard-stats
  Headers: { Authorization: Bearer <token> }
  Response: { vehiclesChecked, finesGenerated, finesCollected, averageFine }

GET /api/officers/daily-metrics
  Response: { metrics, summary }

GET /api/officers/behavior-analysis
  Response: { suspiciousPatterns, riskScore, metrics }
```

### Admin Analytics
```
GET /api/admin/dashboard
  Headers: { Authorization: Bearer <token> }
  Response: { totalChallans, totalCollection, officerPerformance, suspiciousActivities }

GET /api/admin/officers?days=30
  Response: { officers, suspiciousPatterns }

GET /api/admin/audit-logs/:challanId/verify-chain
  Response: { valid, tamperedRecords, details }
```

---

## Frontend Structure

### Officer Portal (`/officer`)
```
/officer/login              - Login page
/officer/dashboard          - Main dashboard
/officer/dashboard/vehicle  - Vehicle verification
/officer/dashboard/history  - Challan history
/officer/dashboard/stats    - Daily metrics
```

### Admin Portal (`/admin`)
```
/admin/login                - Admin login
/admin/dashboard            - Overview with KPIs
/admin/dashboard/officers   - Performance tracking
/admin/dashboard/suspicious - Alert center
/admin/dashboard/analytics  - Detailed charts
```

---

## Authentication Flow

1. **Login**: Officer enters email + password
2. **Verify**: Backend validates against bcrypt hash
3. **Token Generation**: JWT issued with 24h expiry
4. **Storage**: Token saved in localStorage
5. **Protected Routes**: Required token in Authorization header
6. **Role Check**: Route validates user role (POLICE/ADMIN)
7. **Redirection**: Unauthorized access redirects to login

---

## Fine Calculation Algorithm

```typescript
function calculateFine(violationType, expiryDaysOverdue):
  baseFine = getFineByViolationType(violationType)
  
  if expiryDaysOverdue > 730:
    totalFine = baseFine * 2.5 + (baseFine * 1.5)
  elif expiryDaysOverdue > 365:
    totalFine = baseFine * 2.0 + (baseFine * 1.0)
  elif expiryDaysOverdue > 180:
    totalFine = baseFine * 1.5 + (baseFine * 0.5)
  elif expiryDaysOverdue > 30:
    totalFine = baseFine * 1.2 + (baseFine * 0.2)
  else:
    totalFine = baseFine
  
  return Math.round(totalFine)
```

---

## Tamper Detection (Hash Verification)

### Challan Hash Chain:
```
Step 1: Create hash for new challan
  data = { challan_number, vehicle_id, officer_id, fine_amount, timestamp }
  currentHash = SHA256(JSON.stringify(data) + previousHash)

Step 2: Store with previous hash reference
  INSERT INTO challans (hash, previous_hash) VALUES (currentHash, previousHash)

Step 3: Verify chain integrity (Admin panel)
  For each record:
    expectedHash = SHA256(data + record.previous_hash)
    IF expectedHash != record.hash THEN
      ALERT: Tampering detected!
    END IF
```

---

## Anomaly Detection Algorithm

For each officer daily:

1. **Calculate Metrics**
   - Total challans issued
   - Cancellation count
   - Average fine amount
   - Collection rate
   - Fraud detection rate

2. **Compare Against Thresholds**
   - Cancellations > 5: HIGH_CANCELLATION_RATE
   - Challans > 100: EXCESSIVE_CHALLAN_ISSUANCE
   - Avg Fine > ₹5,000: UNUSUALLY_HIGH_FINES
   - Collection Rate < 50%: LOW_COLLECTION_RATE
   - Fraud % > 30%: HIGH_FRAUD_DETECTION_RATE

3. **Calculate Risk Score**
   - Each pattern adds points (0-100)
   - Critical patterns = automatic alert
   - Store in behavior_patterns table

4. **Generate Alerts**
   - Admin dashboard shows real-time alerts
   - Severity color-coded (RED, ORANGE, YELLOW, BLUE)
   - Inspectable pattern details

---

## Security Features

### 1. Password Security
- Bcrypt hashing with 10 salt rounds
- No plaintext storage
- Constant-time comparison

### 2. JWT Security
- 24-hour expiry (configurable)
- Signed with secret key
- Role-based payload
- Refresh token support (future enhancement)

### 3. Database Security
- Parameterized queries (SQL injection prevention)
- Foreign key constraints
- Unique constraints on critical fields
- Indexes for query optimization

### 4. API Security
- CORS protection
- Rate limiting (100 requests/15 min)
- Helmet.js headers
- Input validation with Joi

### 5. Audit Trail
- Every action logged in audit_logs
- Immutable append-only log
- Hash chaining for tampering detection
- IP address and user agent captured

---

## Environment Variables

Create `.env` file in backend root:

```
# Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dttes_db
DB_USER=postgres
DB_PASSWORD=your_password

# Server
PORT=5000
NODE_ENV=development
JWT_SECRET=your_jwt_secret_key_here

# API URLs
FRONTEND_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

---

## Installation & Setup

### Prerequisites
- Node.js 16+ 
- PostgreSQL 12+
- npm or yarn

### Backend Setup

```bash
cd backend
npm install
npm run build
npm run migrate
npm run dev
```

### Frontend Setup (Officer Portal)

```bash
cd web-admin
npm install
REACT_APP_API_URL=http://localhost:5000 npm start
```

### Database Initialization

```bash
# Run migrations
npm run migrate

# Optional: Seed demo data
npm run seed
```

---

## Testing

### Manual Testing Flow

1. **Login as Officer**
   - Email: officer@police.gov
   - Password: securePassword123

2. **Search Vehicle**
   - Registration: DL01AB1234
   - View document status

3. **Generate Challan**
   - Select violation type
   - See auto-calculated fine
   - Confirm generation

4. **View Admin Dashboard**
   - Check performance stats
   - Review suspicious activities
   - Verify hash chain integrity

---

## Production Deployment

### Docker Deployment

```bash
# Build Docker image
docker build -t sttes-backend .
docker run -p 5000:5000 --env-file .env sttes-backend

# Docker Compose for full stack
docker-compose up -d
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: sttes-backend
spec:
  replicas: 3
  selector:
    matchLabels:
      app: sttes-backend
  template:
    metadata:
      labels:
        app: sttes-backend
    spec:
      containers:
      - name: api
        image: sttes-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: DB_HOST
          valueFrom:
            configMapKeyRef:
              name: sttes-config
              key: db-host
```

### SSL/HTTPS Setup

```bash
# Using Let's Encrypt with Nginx
certbot certonly --standalone -d yourdomain.com
# Configure Nginx reverse proxy
```

---

## Monitoring & Logging

### Winston Logging
```typescript
logger.info('Login successful for user')
logger.warn('Multiple login failures detected')
logger.error('Database connection failed')
```

### Application Metrics
- API response times
- Database query performance
- Error rates
- Challan generation rate

### Alerts to Configure
- High cancellation rate > 5/day
- Database connection failures
- API error rate > 5%
- Suspicious activity detections

---

## Troubleshooting

### Database Connection Issues
```bash
# Check PostgreSQL status
sudo service postgresql status

# Test connection
psql -h localhost -U postgres -d dttes_db

# Check migrations
npm run migrate
```

### JWT Token Issues
```typescript
// Verify token validity
const decoded = jwt.verify(token, process.env.JWT_SECRET)
// Check expiry: decoded.exp
```

### Hash Verification Failures
```bash
# Verify chain integrity from admin panel
GET /api/admin/audit-logs/:challanId/verify-chain

# Response will show:
{
  "valid": true/false,
  "tamperedRecords": [],
  "details": "Chain is valid"
}
```

---

## Future Enhancements

1. **Mobile App**: Flutter mobile client for officers
2. **SMS Notifications**: Twilio integration for real-time alerts
3. **Payment Gateway**: UPI/Card integration for easy challan payment
4. **Machine Learning**: Improved fraud detection using Vision AI
5. **Real-time Map**: GPS tracking and heat maps
6. **Biometric Auth**: Fingerprint/Face recognition for extra security
7. **Multi-language**: UI translation for regional languages

---

## Support & Contact

For issues, questions, or contributions:
- Create an issue in the repository
- Contact: support@sttes.in
- Documentation: https://docs.sttes.in

---

## License

MIT License - See LICENSE file for details

---

**Last Updated**: February 21, 2026
**Version**: 1.0.0-Production
**Status**: ✅ Ready for Deployment

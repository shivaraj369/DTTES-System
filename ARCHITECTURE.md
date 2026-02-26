# DTTES System Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Digital Transparent Traffic Enforcement System         │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────────────┐          ┌──────────────────────┐     ┌─────────────┐
│  TRAFFIC POLICE      │          │  ADMIN DASHBOARD     │     │   WEB       │
│   MOBILE APP         │          │   (React)            │     │   PORTAL    │
│   (Flutter)          │          │                      │     │             │
│                      │          │  • Analytics         │     │             │
│ • Number Plate OCR   │          │  • Officer Metrics   │     │             │
│ • Vehicle Check      │          │  • Fraud Detection   │     │             │
│ • Challan Creation   │          │  • Behavior Analysis │     │             │
│ • Payment            │          │                      │     │             │
│ • GPS Location       │          │                      │     │             │
└──────────────────────┘          └──────────────────────┘     └─────────────┘
         │                                  │                          │
         │                                  │                          │
         └──────────────────┬───────────────┘                          │
                            │                                           │
                            ▼                                           │
        ┌─────────────────────────────────────────────────────────┐   │
        │                  EXPRESS REST API                       │   │
        │              (Node.js + TypeScript)                     │   │
        │                                                          │   │
        │  ┌─────────────────────────────────────────────────┐   │   │
        │  │           API Routes & Controllers              │   │   │
        │  │  • /api/auth/* - Authentication                │   │   │
        │  │  • /api/vehicles/* - Vehicle Data              │   │   │
        │  │  • /api/challans/* - Violation Records         │   │   │
        │  │  • /api/payments/* - Payment Processing        │   │   │
        │  │  • /api/admin/* - Analytics                    │   │   │
        │  └─────────────────────────────────────────────────┘   │   │
        │                       │                                 │   │
        │  ┌────────────────────┴────────────────────────────┐   │   │
        │  │          Core Services Layer                    │   │   │
        │  │                                                 │   │   │
        │  │  ┌──────────────────────────────────────────┐  │   │   │
        │  │  │ Vehicle Service                          │  │   │   │
        │  │  │ • Get vehicle by registration            │  │   │   │
        │  │  │ • Check document validity                │  │   │   │
        │  │  │ • Color-coded alerts                     │  │   │   │
        │  │  └──────────────────────────────────────────┘  │   │   │
        │  │                                                 │   │   │
        │  │  ┌──────────────────────────────────────────┐  │   │   │
        │  │  │ Fraud Detection Service                 │  │   │   │
        │  │  │ • Google Gemini Vision API Integration  │  │   │   │
        │  │  │ • Tampering detection                   │  │   │   │
        │  │  │ • Seal authenticity check               │  │   │   │
        │  │  │ • Probability scoring                   │  │   │   │
        │  │  │ • Local fallback detection              │  │   │   │
        │  │  └──────────────────────────────────────────┘  │   │   │
        │  │                                                 │   │   │
        │  │  ┌──────────────────────────────────────────┐  │   │   │
        │  │  │ Challan Service                          │  │   │   │
        │  │  │ • Create violation records               │  │   │   │
        │  │  │ • Automatic fine calculation             │  │   │   │
        │  │  │ • PDF generation                         │  │   │   │
        │  │  │ • Audit logging                          │  │   │   │
        │  │  └──────────────────────────────────────────┘  │   │   │
        │  │                                                 │   │   │
        │  │  ┌──────────────────────────────────────────┐  │   │   │
        │  │  │ Payment Service                          │  │   │   │
        │  │  │ • UPI payment initiation                 │  │   │   │
        │  │  │ • Payment verification                   │  │   │   │
        │  │  │ • Transaction recording                  │  │   │   │
        │  │  └──────────────────────────────────────────┘  │   │   │
        │  │                                                 │   │   │
        │  │  ┌──────────────────────────────────────────┐  │   │   │
        │  │  │ Notification Service                     │  │   │   │
        │  │  │ • Twilio SMS integration                 │  │   │   │
        │  │  │ • Nodemailer email integration           │  │   │   │
        │  │  │ • Challan alerts                         │  │   │   │
        │  │  │ • Payment confirmations                  │  │   │   │
        │  │  └──────────────────────────────────────────┘  │   │   │
        │  │                                                 │   │   │
        │  │  ┌──────────────────────────────────────────┐  │   │   │
        │  │  │ Behavior Analysis Service                │  │   │   │
        │  │  │ • Officer activity monitoring            │  │   │   │
        │  │  │ • Suspicious pattern detection           │  │   │   │
        │  │  │ • Cancellation rate analysis             │  │   │   │
        │  │  │ • Fine amount anomalies                  │  │   │   │
        │  │  │ • Fraud rate analysis                    │  │   │   │
        │  │  └──────────────────────────────────────────┘  │   │   │
        │  │                                                 │   │   │
        │  └─────────────────────────────────────────────────┘   │   │
        │                                                          │   │
        │  ┌────────────────────────────────────────────────┐    │   │
        │  │    Middleware & Security                       │    │   │
        │  │ • JWT Authentication                           │    │   │
        │  │ • Role-based Authorization (POLICE/ADMIN)      │    │   │
        │  │ • Error Handling                               │    │   │
        │  │ • Request Validation                           │    │   │
        │  │ • CORS & Helmet.js Protection                 │    │   │
        │  │ • Rate Limiting                                │    │   │
        │  │ • Logging & Monitoring                         │    │   │
        │  └────────────────────────────────────────────────┘    │   │
        └──────────────────────────────────────────────────────────┘   │
                               │                                       │
                ┌──────────────┼──────────────┬──────────────────┐   │
                │              │              │                  │   │
                ▼              ▼              ▼                  ▼   ▼
        ┌────────────────┐ ┌─────────────┐ ┌──────────────┐ ┌───────────┐
        │  PostgreSQL    │ │ Twilio API  │ │ Google       │ │ UPI       │
        │  Database      │ │ (SMS)       │ │ Gemini Vision│ │ Gateway   │
        │                │ │             │ │ API          │ │           │
        │ • Users        │ │ Send SMS to │ │ (AI Fraud    │ │ Process   │
        │ • Vehicles     │ │ vehicle     │ │  Detection)  │ │ Payments  │
        │ • Licenses     │ │ owners      │ │              │ │           │
        │ • PUC Certs    │ │             │ │ Analyze      │ │ Verify    │
        │ • Insurance    │ │ Send email  │ │ documents    │ │ & Record  │
        │ • Challans     │ │ to vehicle  │ │ for fraud    │ │ Txns      │
        │ • Payments     │ │ owners      │ │              │ │           │
        │ • Audit Logs   │ │             │ │ Return       │ │ Generate  │
        │ • Behavior     │ │ Send alerts │ │ probability  │ │ UPI       │
        │   Patterns     │ │ to admin    │ │ scores       │ │ links     │
        │                │ │             │ │              │ │           │
        │ Indexes on:    │ │ Nodemailer  │ │ Offline      │ │           │
        │ • Registration │ │ (Email)     │ │ fallback     │ │           │
        │ • Officer ID   │ │             │ │              │ │           │
        │ • Created_at   │ │             │ │              │ │           │
        │ • Status       │ │             │ │              │ │           │
        └────────────────┘ └─────────────┘ └──────────────┘ └───────────┘
```

## Data Flow

### 1. **Vehicle Verification Flow**
```
Police App → API (/vehicles/{regNo}) → Database Query
                ↓
         Vehicle Data + Documents
                ↓
         Validate Document Dates
                ↓
         Return with Color Codes (Green/Yellow/Red)
                ↓
         Display to Officer
```

### 2. **Challan Creation with Fraud Detection**
```
Police App (Enter Details) → API (/challans)
        ↓
   Authenticate Officer
        ↓
   Get Vehicle Information
        ↓
   IF Document Provided:
        ↓
    Encode to Base64
        ↓
    Send to Fraud Detection Service
        ↓
    AI Analyzes Image (Tamper, Seal, Font)
        ↓
    Return Fraud Score & Details
        ↓
   Create Challan Record (DB)
        ↓
   Generate PDF Receipt
        ↓
   Create Audit Log (Immutable)
        ↓
   Send Notifications (SMS/Email)
        ↓
   Return Challan to Officer
```

### 3. **Payment Processing**
```
Vehicle Owner (Web/App) → Payment Portal
        ↓
    Select Challan to Pay
        ↓
    Provide UPI Details
        ↓
    API Initiates Payment
        ↓
    Send to UPI Gateway
        ↓
    Gateway Processes Payment
        ↓
    Callback to API (/payments/confirm)
        ↓
    Verify Transaction
        ↓
    Update Challan Status (PAID)
        ↓
    Create Payment Record
        ↓
    Send Confirmation (SMS/Email)
        ↓
    Update Admin Dashboard
```

### 4. **Behavior Analysis**
```
Scheduled Job (Daily 2 AM)
        ↓
   Analyze Each Officer:
        ├─ Count cancellations (Last 24h)
        ├─ Count total challans
        ├─ Calculate avg fine amount
        └─ Calculate fraud detection rate
        ↓
   Compare Against Thresholds:
   ├─ Cancellations > 5 = ALERT
   ├─ Challans > 100 = ALERT
   ├─ Avg Fine > ₹2000 = ALERT
   └─ Fraud Rate > 30% = ALERT
        ↓
   Store Pattern in DB
        ↓
   Create Alert if Suspicious
        ↓
   Display in Admin Dashboard
```

## Authentication & Authorization Flow

```
User Login
    ↓
Credentials → API (/auth/login)
    ↓
Hash & Compare Password
    ↓
Generate JWT Token
    ↓
Return Token to Client
    ↓
Client Stores Token (Local Storage/Secure Storage)
    ↓
All Subsequent Requests:
    ├─ Attach Token in Header
    ├─ Middleware Verifies Token
    ├─ Extract User ID & Role
    ├─ Check Authorization (POLICE/ADMIN)
    └─ Process Request or Return 403
```

## Database Schema Relationships

```
users (POLICE/ADMIN)
    ├─→ police_stations
    ├─→ challans
    └─→ behavior_patterns

vehicles
    ├─→ driving_licenses
    ├─→ puc_certificates
    ├─→ insurance_details
    └─→ challans

challans
    ├─→ vehicles
    ├─→ users (officer_id)
    ├─→ police_stations
    ├─→ document_uploads
    ├─→ payments
    ├─→ audit_logs
    └─→ notifications
```

## Key Processes

### 1. Vehicle Document Validation
- Automatic expiry date checking
- Days remaining calculation
- Color-coded alert generation
- Status updates

### 2. Fraud Detection Pipeline
1. Image reception
2. Base64 encoding
3. API call to Gemini Vision
4. Analysis of:
   - Tampering marks
   - Seal authenticity
   - Font consistency
   - Overall authenticity
5. Probability calculation (0-100%)
6. Fraud level assignment
7. Storage with audit trail

### 3. Challan Generation
1. Vehicle lookup
2. Document verification
3. Fine calculation (based on violation type)
4. GPS location recording
5. PDF generation
6. Audit log creation
7. Owner notification
8. Database persistence

### 4. Officer Behavior Monitoring
- Daily aggregation of officer actions
- Pattern detection against thresholds
- Alert generation for suspicious activity
- Historical tracking
- Admin dashboard integration

## Security Architecture

```
┌─────────────────────────────────────────────────┐
│         Clients (Mobile/Web/Admin)              │
└──────────────────┬──────────────────────────────┘
                   │ HTTPS/TLS
┌──────────────────▼──────────────────────────────┐
│           Input Validation (Joi)                │
├─────────────────────────────────────────────────┤
│           JWT Authentication                    │
├─────────────────────────────────────────────────┤
│     Rate Limiting (100 req/15 min)              │
├─────────────────────────────────────────────────┤
│    CORS & Helmet.js (Security Headers)          │
├─────────────────────────────────────────────────┤
│     Role-Based Authorization (RBAC)             │
├─────────────────────────────────────────────────┤
│    Password Hashing (bcrypt - 10 rounds)        │
├─────────────────────────────────────────────────┤
│    SQL Injection Prevention (Parameterized)     │
├─────────────────────────────────────────────────┤
│      Immutable Audit Logs                       │
└─────────────────────────────────────────────────┘
```

## Deployment Architecture

```
                    Internet
                        │
                 Load Balancer (Nginx)
                        │
        ┌───────────────┼───────────────┐
        │               │               │
    ┌───▼────┐      ┌───▼────┐     ┌───▼────┐
    │  API   │      │  API   │     │  API   │
    │Node.js │      │Node.js │     │Node.js │
    │(PM2)   │      │(PM2)   │     │(PM2)   │
    └────┬───┘      └────┬───┘     └────┬───┘
         │               │              │
         └───────────────┼──────────────┘
                         │
                ┌────────▼────────┐
                │  PostgreSQL     │
                │  (Replication)  │
                │  Master ← Slave │
                └─────────────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    ┌────▼──┐      ┌─────▼──┐    ┌──────▼──┐
    │ Cache │      │ Backup │    │ Replica │
    │ Redis │      │Archive │    │  DB     │
    └───────┘      └────────┘    └─────────┘
```

## Performance Optimization

1. **Database Indexing**
   - registration_number
   - officer_id
   - created_at
   - status
   - expiry_date

2. **Connection Pooling**
   - Max 20 connections
   - Idle timeout: 30s

3. **Caching Strategy**
   - Vehicle data (Redis)
   - API responses
   - Officer metrics

4. **Query Optimization**
   - Pagination for list endpoints
   - Specific column selection
   - Efficient joins

---

This architecture ensures **security, performance, scalability, and transparency** in traffic enforcement operations.

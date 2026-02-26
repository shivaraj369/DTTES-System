# DTTES-System — Run Instructions

This folder contains the DTTES backend and the web-admin frontend. The included `start_all.ps1` script will install dependencies, build the frontend, serve it on port 3000, start the backend on port 5000, and (if run as Administrator) add firewall rules for those ports.

Quick steps for a recipient (Windows):

1. Install Node.js (LTS) and ensure `node` and `npm` are on PATH.
2. Open PowerShell as Administrator (recommended) and run:

```powershell
cd C:\path\to\DTTES-System
.\start_all.ps1
```

What the script does:
- Installs frontend dependencies with `--legacy-peer-deps` to avoid peer conflicts.
- Installs backend dependencies.
- Builds the frontend and serves the static build on port 3000 via `npx serve`.
- Starts the backend in development mode (nodemon + ts-node) on port 5000.
- Optionally opens Windows Firewall for ports 3000 and 5000 (requires admin).

Manual alternative (if you don't want to run the script):

- Frontend (dev server):
  - `cd web-admin`
  - `npm install --legacy-peer-deps`
  - `npm start` (dev server on port 3000)

- Frontend (production static):
  - `cd web-admin`
  - `npm install --legacy-peer-deps`
  - `npm run build`
  - `npx serve -s build -l 3000`

- Backend:
  - `cd backend`
  - `npm install`
  - `npm run dev` (starts backend on port 5000)

If recipients still see "site can't be reached":
- Confirm both frontend and backend processes are running.
- Confirm firewall allows inbound on ports 3000 and 5000.
- If using the LAN URL (e.g. `http://192.168.1.118:3000`), ensure the host machine and client are on the same network.

If you want, I can also add a cross-platform `start_all` script (Node-based) or create a Docker Compose setup for fully reproducible runs.
# Digital Transparent Traffic Enforcement System (DTTES)

## Overview

DTTES is a comprehensive, AI-powered traffic enforcement system designed to eliminate manual document checking, bribery, and corruption in traffic enforcement. The system uses advanced technologies including OCR for vehicle plate recognition, Vision AI for fraud detection, and immutable audit logs for complete transparency.

## Key Features

### 🚗 Vehicle Management
- **OCR-Based Number Plate Scanning**: Automatic extraction of vehicle registration numbers using on-device machine learning
- **Real-Time Document Verification**: Instant status checks for:
  - Driving License (validity, expiry date)
  - PUC Certificate (pollution under control)
  - Insurance Details
- **Color-Coded Alerts**: Visual indicators for document status (Green: Valid, Yellow: Expiring Soon, Red: Expired)

### 🔍 Fraud Detection System
- **AI-Powered Document Verification**: Uses Google's Gemini Vision API to detect:
  - Document tampering
  - Fake seals and holograms
  - Font inconsistencies
  - Image manipulation
- **Fraud Probability Score**: 0-100% reliability scoring for detected anomalies
- **Real-Time Analysis**: Edge-case detection and offline fallback capabilities

### 📱 Digital Challan System
- **Automatic Generation**: Tampering-proof digital violations records
- **Stored Data**:
  - Vehicle number and owner details
  - Officer ID and station information
  - GPS location and timestamp
  - Violation type classification
  - Fine amount (auto-calculated based on violation)
  - AI fraud detection score and level
  - Payment status tracking

### 💳 Payment Integration
- **UPI-Based Payments**: Seamless online payment with:
  - Multiple payment gateway support
  - Transaction verification
  - Automatic payment confirmation
  - Receipt generation
- **Cashless Transactions**: Complete elimination of cash-based fine collection

### 📧 Notification System
- **Multi-Channel Alerts**:
  - SMS notifications via Twilio
  - Email notifications with formatted receipts
  - Real-time payment confirmations
- **Owner Notifications**: Direct communication with vehicle owners

### 📊 Admin Dashboard
- **Real-Time Analytics**: Monitor system-wide metrics
- **Officer Performance Tracking**: 
  - Total challans issued
  - Fine collection rates
  - Performance rankings
- **Suspicious Activity Detection**:
  - High challan cancellation rates
  - Unusual fine amounts
  - Document fraud detection anomalies
  - Behavior pattern analysis

### 🔐 Immutable Audit Logs
- **Complete Transparency**: All actions logged and versioned
- **Corruption Prevention**: Prevents unauthorized challan deletion or modification
- **Compliance Tracking**: Records user, timestamp, and action details
- **Data Integrity**: Cryptographically secured audit trail

## System Architecture

### Backend Stack
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with complex schemas
- **Authentication**: JWT-based with role-based access control
- **API Security**: Helmet.js, CORS, Rate limiting

### Mobile Frontend (Flutter)
- **Platform**: iOS & Android
- **OCR Engine**: Google ML Kit
- **State Management**: Provider pattern
- **Local Storage**: SharedPreferences & Hive

### Admin Dashboard (React)
- **UI Framework**: Ant Design
- **Charts**: Recharts
- **State Management**: Context API
- **HTTP Client**: Axios

### Database (PostgreSQL)
- **Users**: Role-based access (Police/Admin)
- **Vehicles**: Registration and owner details
- **Documents**: License, PUC, Insurance tracking
- **Challans**: Complete violation records
- **Audit Logs**: Immutable transaction history
- **Payments**: Transaction tracking
- **Behavior Patterns**: Officer activity monitoring

## Project Structure

```
DTTES-System/
├── backend/                    # Node.js + Express Backend
│   ├── src/
│   │   ├── config/            # Database & Logger configuration
│   │   ├── controllers/       # API controller logic
│   │   ├── middleware/        # Auth & error handling
│   │   ├── routes/            # API endpoints
│   │   ├── services/          # Business logic
│   │   │   ├── vehicleService.ts
│   │   │   ├── fraudDetectionService.ts
│   │   │   ├── challanService.ts
│   │   │   ├── paymentService.ts
│   │   │   ├── notificationService.ts
│   │   │   ├── pdfService.ts
│   │   │   └── behaviorAnalysisService.ts
│   │   ├── utils/             # Helpers & utilities
│   │   └── index.ts           # Main application
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.example
│
├── mobile/                     # Flutter Mobile App
│   ├── lib/
│   │   ├── screens/           # UI screens
│   │   ├── services/          # API & business logic
│   │   └── main.dart
│   └── pubspec.yaml
│
├── web-admin/                  # React Admin Dashboard
│   ├── src/
│   │   ├── components/        # React components
│   │   ├── services/          # API & Auth services
│   │   ├── App.tsx
│   │   └── index.tsx
│   └── package.json
│
├── database/                   # Database schemas
│   └── migrations.ts
│
└── docs/                       # Documentation
    ├── API.md
    ├── DEPLOYMENT.md
    └── USER_GUIDE.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new police officer/admin
- `POST /api/auth/login` - Login with email and password
- `POST /api/auth/verify` - Verify JWT token
- `GET /api/auth/profile` - Get user profile

### Vehicles
- `GET /api/vehicles/{registrationNumber}` - Get vehicle with document status
- `PATCH /api/vehicles/{registrationNumber}/documents` - Update documents

### Challans
- `POST /api/challans` - Create new challan
- `GET /api/challans/{challanId}` - Get challan details
- `GET /api/challans/officer/list` - Get officer's challans
- `PATCH /api/challans/{challanId}/status` - Update challan status

### Payments
- `POST /api/payments/initiate` - Initiate UPI payment
- `POST /api/payments/confirm` - Confirm payment
- `GET /api/payments/{challanId}/status` - Get payment status

### Admin Analytics
- `GET /api/admin/analytics/dashboard` - Overall statistics
- `GET /api/admin/analytics/behavior` - Officer behavior analysis
- `GET /api/admin/analytics/challans` - Challan statistics
- `GET /api/admin/suspicious-officers` - List suspicious officers

## Installation & Setup

### Prerequisites
- Node.js 16+ and npm/yarn
- PostgreSQL 13+
- Flutter SDK (for mobile)
- React Developer Tools (for web)

### Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Configure environment variables
# Set database credentials, API keys, JWT secret

# Run migrations
npm run migrate

# Start development server
npm run dev
```

### Mobile App Setup

```bash
# Navigate to mobile
cd mobile

# Get dependencies
flutter pub get

# Run on iOS
flutter run -d iphone

# Run on Android
flutter run -d android
```

### Web Admin Dashboard

```bash
# Navigate to web-admin
cd web-admin

# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build
```

## Database Setup

```bash
# Create database
createdb dttes_db

# Run migrations (handled by backend)
npm run migrate
```

## Environment Variables

```env
# Backend (.env)
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dttes_db
DB_USER=postgres
DB_PASSWORD=your_password

JWT_SECRET=your_secure_secret_key
JWT_EXPIRY=7d

NODE_ENV=development
PORT=5000
API_URL=http://localhost:5000

# Vision AI
GEMINI_API_KEY=your_gemini_api_key

# UPI Payment
UPI_MERCHANT_ID=merchant_id
UPI_API_KEY=api_key
UPI_SECRET=secret

# SMS Notifications
TWILIO_ACCOUNT_SID=account_sid
TWILIO_AUTH_TOKEN=auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Email
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=app_password
```

## Features in Detail

### OCR Vehicle Number Plate Extraction
- Automatically detects and extracts registration numbers from vehicle photos
- Supports Indian number plate formats
- Offline processing with fallback to online API

### AI Fraud Detection Workflow
1. Officer uploads document image (License/PUC/Insurance)
2. Image sent to Gemini Vision API
3. AI analyzes for:
   - Tamper marks
   - Seal authenticity
   - Font consistency
   - Image artifacts
4. Fraud probability calculated (0-100%)
5. Fraud level assigned (LOW/MEDIUM/HIGH/CRITICAL)
6. Result stored in database with audit log

### Challan Generation & Payment
1. Officer logs violation with vehicle number
2. System fetches vehicle and document details
3. Fraud detection performed if documents provided
4. Digital challan generated with:
   - Unique challan number
   - QR code for verification
   - Vehicle & owner details
   - Violation type and fine amount
   - Officer information and GPS location
   - AI fraud score
5. PDF receipt generated
6. Owner notified via SMS and email
7. UPI payment link provided
8. Upon payment:
   - Challan marked as PAID
   - Payment confirmed via SMS/email
   - Receipt uploaded to vehicle owner's account

### Behavior Analysis & Suspicious Activity Detection
Monitors officers for:
- Challan cancellation rates (> 5 per day = suspicious)
- Excessive challan issuance (> 100 per day = suspicious)
- Unusually high fine amounts (> ₹2000 average = suspicious)
- High fraud detection rate (> 30% = suspicious)

Results displayed in admin dashboard with alerts and patterns

### Immutable Audit Logging
Every challan action logged:
- Creation (NEW)
- Status updates (ISSUED → PAID)
- Cancellations/Disputes
- Payment confirmations
- Officer actions

Audit logs cannot be deleted; only append operations allowed

## Security Features

1. **JWT Authentication**: Secure token-based authentication with expiry
2. **Role-Based Access Control**: POLICE and ADMIN roles with separate permissions
3. **Database Encryption**: Sensitive data encrypted at rest
4. **HTTPS Only**: All API communications encrypted
5. **Rate Limiting**: DDoS protection with request throttling
6. **Helmet.js**: HTTP headers security headers
7. **CORS Protection**: Controlled cross-origin access
8. **Password Hashing**: bcrypt with salt rounds
9. **Input Validation**: Joi schema validation
10. **Immutable Logs**: Tamper-proof audit trail

## Testing

```bash
# Backend tests
cd backend
npm test

# Mobile tests
cd mobile
flutter test

# Web tests
cd web-admin
npm test
```

## Deployment

See [DEPLOYMENT.md](./docs/DEPLOYMENT.md) for:
- Production database setup
- Server configuration
- Docker containerization
- CI/CD pipeline
- Monitoring and logging
- Backup and recovery

## Troubleshooting

### Common Issues

**Database Connection Error**
- Verify PostgreSQL is running
- Check connection string in .env
- Ensure database user has proper permissions

**Vision AI Not Working**
- Verify Gemini API key is valid
- Check API quota and billing
- Fallback to local fraud detection works offline

**Payment Integration Issues**
- Verify UPI credentials
- Check merchant account status
- Test with sandbox environment first

**Mobile OCR Not Detecting Plates**
- Ensure good lighting
- Keep camera steady
- Use high-resolution images
- Check ML Kit models are downloaded

## Guidelines for Deployment

### Production Checklist
- [ ] Set NODE_ENV=production
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Configure HTTPS certificates
- [ ] Set up database backups
- [ ] Enable SSL verification
- [ ] Configure email/SMS providers
- [ ] Set up monitoring and alerts
- [ ] Test payment integration
- [ ] Configure API rate limits
- [ ] Document API for external integration

### Performance Optimization
- Database indexing on frequently queried columns
- Redis caching for vehicle records
- CDN for static assets
- Image compression for uploads
- Database connection pooling
- Query optimization and pagination

## Support & Contribution

For issues, feature requests, or contributions:
- Create an issue in the repository
- Follow the project's coding standards
- Submit pull requests with documentation
- Add tests for new features

## License

This project is licensed under the MIT License. See LICENSE file for details.

## Contact & Support

For technical support or queries:
- Email: support@dttes.gov.in
- Documentation: https://dttes.gov.in/docs
- Status Page: https://status.dttes.gov.in

---

**Last Updated**: February 2024
**Version**: 1.0.0

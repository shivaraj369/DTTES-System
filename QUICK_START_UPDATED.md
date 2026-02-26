# STTES Quick Start Guide

## 5-Minute Setup (Development)

### Windows Users
```bash
# 1. Navigate to project root
cd DTTES-System

# 2. Run setup script
setup.bat dev

# 3. Open browser
# Backend:  http://localhost:5000
# Frontend: http://localhost:3000
```

### Linux/Mac Users
```bash
# 1. Navigate to project root
cd DTTES-System

# 2. Make setup script executable
chmod +x setup.sh

# 3. Run setup script
./setup.sh dev

# 4. Open browser
# Backend:  http://localhost:5000
# Frontend: http://localhost:3000
```

---

## Manual Setup (Step-by-Step)

### Step 1: Prerequisites
- Node.js 16+ ([Download](https://nodejs.org))
- PostgreSQL 12+ ([Download](https://www.postgresql.org/download))
- Git

### Step 2: Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
# DB_HOST=localhost
# DB_PORT=5432
# DB_NAME=dttes_db
# DB_USER=postgres
# DB_PASSWORD=your_password

# Build TypeScript
npm run build

# Run migrations
npm run migrate

# Start server
npm run dev
```

Backend runs on: `http://localhost:5000`

### Step 3: Frontend Setup
```bash
cd web-admin

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000" > .env

# Start dev server
npm start
```

Frontend runs on: `http://localhost:3000`

---

## Login Credentials

### Officer Portal
- **Email**: officer@police.gov
- **Password**: securePassword123
- **Access**: Officer Dashboard with vehicle search & challan generation

### Admin Portal
- **Email**: admin@police.gov
- **Password**: securePassword123
- **Access**: Analytics, suspicious activity detection, officer performance

---

## Core Features to Test

### 1. Officer Dashboard
- Login with officer credentials
- View daily metrics (vehicles checked, fines generated)
- Search vehicle by registration number
- View document status (DL, PUC, Insurance)
- Generate challan with auto-calculated fine
- View challan history

### 2. Admin Dashboard
- KPI metrics (total challans, collection amount)
- 7-day trend analysis
- Officer performance rankings
- Suspicious activity alerts (high cancellation, unusual fines, etc.)
- Hash chain verification for tamper detection

### 3. Fine Calculation
Examples:
- Expired DL: ₹5,000
- Expired PUC: ₹10,000
- Expired Insurance: ₹1,000
- + Additional penalties for days overdue

### 4. Anomaly Detection
Automatically detects:
- High cancellation rates (>5/day)
- Unusually high fines (>₹5,000 avg)
- Low collection rates (<50%)
- High fraud detection rates (>30%)

---

## API Endpoints

### Authentication
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"officer@police.gov","password":"securePassword123"}'

# Response: { "success": true, "token": "jwt_token", "user": {...} }
```

### Vehicle Search
```bash
curl -X GET http://localhost:5000/api/vehicles/DL01AB1234 \
  -H "Authorization: Bearer <token>"
```

### Generate Challan
```bash
curl -X POST http://localhost:5000/api/challans/create \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "registrationNumber": "DL01AB1234",
    "violationType": "EXPIRED_DL",
    "gpsLatitude": 28.7041,
    "gpsLongitude": 77.1025,
    "locationAddress": "Connaught Place, Delhi"
  }'
```

---

## Database Operations

### View Database
```bash
# Connect to PostgreSQL
psql -h localhost -d dttes_db -U postgres

# View tables
\dt

# View challans
SELECT * FROM challans;

# View audit logs with hash chaining
SELECT id, challan_id, action, hash, previous_hash FROM audit_logs;

# Verify hash chain
SELECT hash, previous_hash FROM challans ORDER BY created_at DESC LIMIT 5;
```

### Reset Database
```bash
# Drop database
dropdb -U postgres dttes_db

# Recreate and migrate
npm run migrate
```

---

## Troubleshooting

### Port Already in Use
```bash
# Find process on port 5000
lsof -i :5000  # Mac/Linux

# Kill process
kill -9 <PID>

# On Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Database Connection Error
```bash
# Check PostgreSQL is running
sudo service postgresql status

# on Mac
brew services list

# Test connection
psql -h localhost -U postgres
```

### JWT Token Issues
- Token expires after 24 hours
- Clear localStorage if token is invalid
- Re-login to get new token

### Hash Verification Failed
- Indicates possible data tampering
- Check admin dashboard: /api/admin/audit-logs/:challanId/verify-chain
- Contact system administrator

---

## Project Structure

```
DTTES-System/
├── backend/
│   ├── src/
│   │   ├── controllers/        # Request handlers
│   │   ├── services/           # Business logic
│   │   ├── routes/             # API endpoints
│   │   ├── middleware/         # Authentication, validation
│   │   ├── models/             # Database schema
│   │   └── utils/              # Helpers, crypto, errors
│   ├── dist/                   # Compiled JavaScript
│   ├── package.json
│   └── tsconfig.json
│
├── web-admin/
│   ├── src/
│   │   ├── components/         # React components
│   │   │   ├── OfficerLoginPage.tsx
│   │   │   ├── OfficerDashboard.tsx
│   │   │   ├── VehicleVerification.tsx
│   │   │   └── ChallanHistory.tsx
│   │   ├── services/           # API client
│   │   └── App.tsx             # Root component
│   ├── public/                 # Static files
│   └── package.json
│
├── database/
│   └── migrations.ts          # Database schema
│
├── setup.sh                    # Linux/Mac setup
├── setup.bat                   # Windows setup
├── STTES_COMPLETE_DOCUMENTATION.md
└── QUICK_START.md             # This file
```

---

## Common Commands

```bash
# Backend

# Development mode with auto-reload
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run database migrations
npm run migrate

# Frontend

# Start React dev server
npm start

# Build for production
npm run build

# Run tests
npm test
```

---

## Next Steps

1. ✅ Setup complete
2. 📱 Test Officer Dashboard (vehicle search, challan generation)
3. 📊 Test Admin Dashboard (analytics, suspicious activity detection)
4. 🔐 Verify hash chain integrity (tamper detection)
5. 📈 Monitor performance metrics
6. 🚀 Deploy to production (see STTES_COMPLETE_DOCUMENTATION.md)

---

## Support

For issues or questions:
- Check STTES_COMPLETE_DOCUMENTATION.md for detailed docs
- Review backend logs: `backend/logs/`
- Check browser console for frontend errors
- Verify database is running and accessible

---

**System Status**: ✅ Production Ready
**Last Updated**: February 2026
**Version**: 1.0.0

# STTES - Developer Quick Reference

## 🚀 Quick Start (5 Minutes)

### Windows
```powershell
# 1. Navigate to project
cd c:\DTTES-System

# 2. Run setup
.\setup.bat

# 3. Choose option 2 (Dev) or 3 (Production)
```

### Linux/Mac
```bash
# 1. Navigate to project
cd ~/DTTES-System

# 2. Run setup
chmod +x setup.sh
./setup.sh

# 3. Choose option 2 (Dev) or 3 (Production)
```

## 📋 Test Credentials

### Officer Login
- **Email**: officer@example.com
- **Password**: password123
- **Role**: POLICE

### Admin Login
- **Email**: admin@example.com
- **Password**: password123
- **Role**: ADMIN

## 🔗 URLs

- **Officer Portal**: http://localhost:3000/officer
- **Admin Portal**: http://localhost:3000/admin
- **Backend API**: http://localhost:5000/api
- **API Docs**: http://localhost:5000/api/docs

## 📡 Essential API Endpoints

### Auth
```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"officer@example.com","password":"password123"}'

# Get token from response
```

### Vehicle Check
```bash
# Search vehicle
curl -X GET "http://localhost:5000/api/vehicles/HR-26-AB-1234" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Challan
```bash
# Generate challan
curl -X POST http://localhost:5000/api/challans/create \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "registrationNumber":"HR-26-AB-1234",
    "violationType":"EXPIRED_DL",
    "gpsLatitude":28.7041,
    "gpsLongitude":77.1025,
    "locationAddress":"Delhi"
  }'
```

### Get Dashboard Stats
```bash
# Officer dashboard
curl -X GET http://localhost:5000/api/officers/dashboard-stats \
  -H "Authorization: Bearer YOUR_TOKEN"

# Admin dashboard
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Verify Hash Chain
```bash
# Check for tampering
curl -X GET "http://localhost:5000/api/admin/audit-logs/CHALLAN_ID/verify-chain" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🗂️ Key Files to Know

### Backend Core
- `backend/src/index.ts` - Express server setup
- `backend/src/utils/crypto.ts` - Blockchain hashing
- `backend/src/utils/helpers.ts` - Fine calculation
- `backend/src/services/challanService.ts` - Challan logic
- `backend/src/services/behaviorAnalysisService.ts` - Anomaly detection

### Frontend Core
- `web-admin/src/components/OfficerLoginPage.tsx` - Officer auth
- `web-admin/src/components/OfficerDashboard.tsx` - Officer UI
- `web-admin/src/components/VehicleVerification.tsx` - Vehicle search
- `web-admin/src/components/AdminDashboardEnhanced.tsx` - Admin analytics

### Configuration
- `backend/.env` - Backend config (PORT, DB_URL, JWT_SECRET)
- `web-admin/.env` - Frontend config (REACT_APP_API_URL)
- `database/migrations.ts` - Database schema

## 🔧 Common Tasks

### Restart Backend
```bash
cd backend
npm run dev
# or
npm start
```

### Restart Frontend
```bash
cd web-admin
npm start
```

### Check Database
```bash
# Connect to PostgreSQL
psql -U postgres -d dttes_db

# View tables
\dt

# View challans
SELECT * FROM challans LIMIT 5;
```

### Update Fine Calculation
```bash
# Edit: backend/src/utils/helpers.ts
# Function: calculateDetailedFine()
# Test with different violation types
```

### Check Logs
```bash
# Backend logs
tail -f backend/logs/app.log

# Browser console (F12)
# Check for API errors
```

## 🧪 Testing Workflows

### Test Officer Flow
1. Open http://localhost:3000/officer
2. Login with officer@example.com / password123
3. Search vehicle: HR-26-AB-1234
4. Create challan (select violation)
5. Download PDF receipt

### Test Admin Flow
1. Open http://localhost:3000/admin
2. Login with admin@example.com / password123
3. View dashboard KPIs
4. Check suspicious activities
5. Verify hash chain integrity

### Test Hash Verification
1. Get a challan ID from database
2. Call: `/api/admin/audit-logs/{challanId}/verify-chain`
3. If `valid: true` → No tampering
4. If `valid: false` → Tampering detected

### Test Anomaly Detection
1. Generate 20+ challans rapidly
2. Call: `/api/admin/officers/{officerId}/metrics`
3. Check if `riskScore > 70` and `anomalies` detected

## 🔐 Security Checks

### Verify Authentication
```bash
# Invalid token
curl -X GET http://localhost:5000/api/officers/dashboard-stats \
  -H "Authorization: Bearer invalid_token"
# Expected: 401 Unauthorized

# Valid token
curl -X GET http://localhost:5000/api/officers/dashboard-stats \
  -H "Authorization: Bearer YOUR_VALID_TOKEN"
# Expected: 200 OK with data
```

### Check Role-Based Access
```bash
# Officer accessing admin endpoint (should fail)
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer OFFICER_TOKEN"
# Expected: 403 Forbidden
```

## 📊 Database Queries

### View All Challans
```sql
SELECT id, registration_number, violation_type, fine_amount, status, created_at FROM challans ORDER BY created_at DESC LIMIT 10;
```

### Check Hash Chain Integrity
```sql
SELECT id, hash, previous_hash, hash_verified FROM audit_logs WHERE entity_id = 'CHALLAN_ID' ORDER BY created_at;
```

### View Suspicious Activities
```sql
SELECT * FROM behavior_patterns WHERE severity IN ('CRITICAL', 'HIGH') ORDER BY detected_at DESC;
```

### Get Officer Performance
```sql
SELECT 
  user_id, 
  COUNT(*) as total_challans,
  SUM(CASE WHEN status='PAID' THEN 1 ELSE 0 END) as paid_count,
  AVG(fine_amount) as avg_fine
FROM challans 
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY user_id;
```

## ⚙️ Environment Variables

### backend/.env
```env
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://postgres:password@localhost:5432/dttes_db
JWT_SECRET=your_secret_key_here
JWT_EXPIRY=24h
BCRYPT_ROUNDS=10
LOG_LEVEL=info
```

### web-admin/.env
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

## 🐛 Debugging Tips

### Backend Issues
```bash
# Check logs
tail -f backend/logs/app.log

# Monitor requests
npm run dev -- --inspect

# Test database
psql -U postgres -d dttes_db -c "SELECT version();"
```

### Frontend Issues
```bash
# Console errors (F12)
# Check Network tab for API failures
# Check Storage for JWT token

# Clear cache
rm -rf node_modules package-lock.json
npm install
```

### Common Error Codes
- `400`: Bad request (validate input)
- `401`: Unauthorized (check token)
- `403`: Forbidden (check role)
- `404`: Not found (check resource)
- `500`: Server error (check logs)

## 🚀 Performance Tips

### Backend Optimization
- Use database indexes (already configured)
- Enable query caching for read operations
- Use connection pooling
- Implement pagination for large datasets

### Frontend Optimization
- Use React.memo() for component caching
- Lazy load components
- Minify CSS/JS in production
- Enable GZIP compression

### Database Optimization
- Monitor slow queries
- Check index usage
- Archive old audit logs
- Vacuum tables regularly

## 📚 Documentation Files

- `STTES_COMPLETE_DOCUMENTATION.md` - Full technical documentation
- `QUICK_START_UPDATED.md` - Setup and troubleshooting guide
- `SYSTEM_COMPLETE_SUMMARY.md` - Architecture and deployment guide
- `setup.sh` - Linux/Mac automated setup
- `setup.bat` - Windows automated setup

## 🆘 Getting Help

1. **Check docs**: Read STTES_COMPLETE_DOCUMENTATION.md first
2. **Check logs**: `tail -f backend/logs/app.log`
3. **Test API**: Use curl or Postman
4. **Database**: Connect with psql and check data
5. **Browser**: Press F12 and check console

## ✅ Pre-Deployment Checklist

- [ ] All tests passing
- [ ] No console errors
- [ ] Database migrations completed
- [ ] Environment variables set
- [ ] JWT secret configured
- [ ] HTTPS enabled for production
- [ ] Rate limiting configured
- [ ] Logging enabled
- [ ] Backups scheduled
- [ ] Monitoring alerts set up

---

**Happy Coding! 🎉**

For comprehensive documentation, see: STTES_COMPLETE_DOCUMENTATION.md

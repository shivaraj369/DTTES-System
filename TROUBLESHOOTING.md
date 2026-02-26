# STTES - Troubleshooting & Technical Support Guide

## 🚨 Emergency Troubleshooting

### System Won't Start

**Problem**: Services not starting
```bash
# Check if ports are in use
# Windows
netstat -ano | findstr :5000
netstat -ano | findstr :3000

# Linux/Mac
lsof -i :5000
lsof -i :3000

# Kill process using port
# Windows
taskkill /PID {PID} /F

# Linux/Mac
kill -9 {PID}

# Try starting again
npm run dev
```

**Problem**: Node.js not installed
```bash
# Check version
node --version
npm --version

# If not installed, download from nodejs.org
# Then restart your terminal
```

**Problem**: PostgreSQL connection failed
```bash
# Check if PostgreSQL is running
# Windows: Check Services
# Linux/Mac: 
sudo systemctl status postgresql

# Test connection
psql -U postgres -d dttes_db -c "SELECT 1;"

# If database doesn't exist, create it
createdb -U postgres dttes_db
```

---

## 🔴 Common Errors & Solutions

### Error: "EADDRINUSE: address already in use :::5000"

**Solution**:
```bash
# On Windows
netstat -ano | findstr :5000
taskkill /PID 12345 /F

# On Mac/Linux
lsof -i :5000
kill -9 63147

# Or change port
PORT=5001 npm run dev
```

---

### Error: "Error: connect ECONNREFUSED 127.0.0.1:5432"

**Solution**: PostgreSQL not running
```bash
# Windows - Start PostgreSQL service
# Open Services → Find "PostgreSQL" → Right-click → Start

# Mac
brew services start postgresql

# Linux
sudo systemctl start postgresql

# Verify it's running
psql -U postgres -c "SELECT version();"
```

---

### Error: "JWT malformed" or "Invalid token"

**Solution**: Token has expired or is corrupted
```bash
# Clear localStorage and login again
# Browser console:
localStorage.clear()
location.reload()

# Then re-login with valid credentials
```

---

### Error: "Unexpected token" in frontend

**Solution**: API returning error, not JSON
```bash
# Check backend is running
curl http://localhost:5000/api/health

# Check .env file has correct API URL
cat web-admin/.env
# REACT_APP_API_URL=http://localhost:5000/api

# Restart frontend
cd web-admin
npm start
```

---

### Error: "Cannot find module" or missing dependencies

**Solution**: Reinstall dependencies
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install
npm run build

# Frontend
cd ../web-admin
rm -rf node_modules package-lock.json
npm install
npm start
```

---

### Error: "Role-based authorization failed" (403 Forbidden)

**Solutions**:
```javascript
// 1. Check token role
const token = localStorage.getItem('token');
console.log(atob(token.split('.')[1])); // Decode JWT middle section

// 2. Verify user role in database
psql -U postgres -d dttes_db
SELECT email, role FROM users WHERE email = 'officer@example.com';

// 3. Make sure using correct endpoint
// Officer use: /api/officers/*
// Admin use: /api/admin/*
```

---

### Error: "Hash verification failed - Tampering detected"

**Solution**: Data has been modified after recording
```javascript
// This is INTENTIONAL for security
// Do NOT proceed if this error appears - it indicates tampering
// Steps:
// 1. Log the incident
// 2. Contact administrator
// 3. Initiate investigation
// 4. Check audit logs for who modified it

// To verify what was changed:
GET /api/admin/audit-logs/{challanId}/verify-chain
// Returns tamperedRecords array with details
```

---

### Error: "Database migration failed"

**Solution**: Reset and reapply migrations
```bash
# Connect to database
psql -U postgres -d dttes_db

# Drop all tables (caution: deletes data!)
DROP SCHEMA public CASCADE;
CREATE SCHEMA public;

# Exit
\q

# Reapply migrations
cd backend
npm run migrate

# Seed test data
npm run seed
```

---

## 🔍 Diagnostic Checks

### API Is Responding
```bash
curl -v http://localhost:5000/api/health
# Expected: HTTP 200 with { "status": "ok" }
```

### Database Is Connected
```bash
# Check backend logs
tail -f backend/logs/app.log
# Should show: "Database connected successfully"
```

### Frontend Can Reach Backend
```javascript
// In browser console
fetch('http://localhost:5000/api/health')
  .then(r => r.json())
  .then(d => console.log(d))
  .catch(e => console.error('Backend unavailable:', e))
```

### Authentication Is Working
```bash
# Get token
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"officer@example.com","password":"password123"}'

# Should return: { "success": true, "token": "eyJ..." }

# Use token
curl -H "Authorization: Bearer eyJ..." \
  http://localhost:5000/api/officers/dashboard-stats

# Should return: { "vehiclesChecked": 0, ... }
```

### Hash Chain Is Intact
```bash
# Get a challan ID
psql -U postgres -d dttes_db
SELECT id FROM challans LIMIT 1;

# Verify its hash chain
curl -H "Authorization: Bearer TOKEN" \
  "http://localhost:5000/api/admin/audit-logs/{ID}/verify-chain"

# Should return: { "valid": true, "tamperedRecords": [] }
```

---

## 📊 Performance Troubleshooting

### Slow API Responses

**Check database queries**:
```sql
-- Enable query logging
ALTER SYSTEM SET log_statement = 'all';
SELECT pg_reload_conf();

-- Check logs
tail -f /var/log/postgresql/postgresql.log

-- Look for queries > 1000ms
SELECT query, mean_time FROM pg_stat_statements 
WHERE mean_time > 1000 
ORDER BY mean_time DESC;
```

**Check indexes**:
```sql
-- Verify indexes exist
SELECT * FROM pg_indexes 
WHERE tablename = 'challans';

-- Create missing indexes
CREATE INDEX idx_challans_registration ON challans(registration_number);
CREATE INDEX idx_challans_officer_id ON challans(officer_id);
CREATE INDEX idx_challans_created_at ON challans(created_at);
```

**Check connections**:
```sql
-- View active connections
SELECT count(*) FROM pg_stat_activity;
-- Should be < 20

-- Kill idle connections
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE state = 'idle' 
AND query_start < NOW() - INTERVAL '1 hour';
```

### High CPU/Memory Usage

**Backend**:
```bash
# Monitor process
# Windows
tasklist /FI "IMAGENAME eq node.exe"

# Mac/Linux
ps aux | grep node

# Check for memory leaks
node --inspect index.ts
# Visit chrome://inspect in Chrome
```

**Frontend**:
```javascript
// Check for infinite loops or unoptimized renders
console.log('Components rendered:', performance.getEntriesByType('measure'))

// Use React DevTools profiler
// Check for unnecessary rerenders
```

---

## 🗄️ Database Troubleshooting

### Database Is Locked

```sql
-- Check active connections
SELECT pid, usename, query, state_change 
FROM pg_stat_activity 
WHERE datname = 'dttes_db';

-- Kill blocking connections
SELECT pg_terminate_backend(pid) 
FROM pg_stat_activity 
WHERE datname = 'dttes_db' AND state = 'idle';
```

### Out Of Disk Space

```bash
# Check disk usage
# Windows
dir C:\ | find "DTTES"

# Linux/Mac
du -sh ~/DTTES-System

# Clear old logs
rm backend/logs/app-*.log

# Archive old audit logs
# Database
DELETE FROM audit_logs WHERE created_at < NOW() - INTERVAL '1 year';
```

### Database Corruption

```sql
-- Run integrity check
REINDEX DATABASE dttes_db;

-- Vacuum and analyze
VACUUM FULL;
ANALYZE;

-- Check for corruption
SELECT * FROM pg_catalog.pg_class 
WHERE relname = 'challans' AND relnamespace = 2200;
```

---

## 🔒 Security Troubleshooting

### Suspect Breach

**Immediate Actions**:
```bash
# 1. Check audit logs
SELECT * FROM audit_logs 
WHERE created_at > NOW() - INTERVAL '1 hour' 
ORDER BY created_at DESC;

# 2. Check for suspicious behavior
SELECT * FROM behavior_patterns 
WHERE severity = 'CRITICAL' 
ORDER BY detected_at DESC;

# 3. Reset admin passwords
UPDATE users 
SET password_hash = bcrypt('NewSecurePassword123') 
WHERE role = 'ADMIN';

# 4. Revoke all JWT tokens (can't do at runtime, requires new deployment)
# Update JWT_SECRET in .env and redeploy
```

### Unauthorized Access Detected

```sql
-- Find accounts with unusual activity
SELECT user_id, COUNT(*) as login_attempts, 
       MAX(created_at) as last_attempt
FROM audit_logs 
WHERE action = 'LOGIN' 
AND created_at > NOW() - INTERVAL '24 hours'
GROUP BY user_id 
HAVING COUNT(*) > 10;

-- Lock suspicious accounts
UPDATE users SET is_active = false 
WHERE id IN (SELECT user_id FROM above_query);

-- Review access logs
SELECT * FROM audit_logs 
WHERE user_id = 'SUSPECT_ID' 
ORDER BY created_at DESC LIMIT 100;
```

### Hash Chain Tampering

```sql
-- Identify tampered records
SELECT id, entity_id, hash, previous_hash 
FROM audit_logs 
WHERE hash_verified = false 
ORDER BY created_at DESC;

-- Mark for investigation
UPDATE audit_logs 
SET investigation_required = true 
WHERE hash_verified = false;

-- Create incident report
INSERT INTO incidents (type, severity, affected_challan, discovered_at)
SELECT 'TAMPERING', 'CRITICAL', entity_id, NOW()
FROM audit_logs WHERE hash_verified = false;
```

---

## 📱 Frontend Debugging

### React Component Not Updating

```javascript
// Check if re-render is happening
import { Profiler } from 'react';

<Profiler id="ComponentName" onRender={onRenderCallback}>
  <YourComponent />
</Profiler>

function onRenderCallback(id, phase, actualDuration) {
  console.log(id, phase, actualDuration + 'ms');
}
```

### API Call Not Working

```javascript
// Add debugging
const response = await fetch(`${API_URL}/endpoint`, {
  headers: { 'Authorization': `Bearer ${token}` }
});

console.log('Status:', response.status);
console.log('Response:', await response.json());

// If 401: Token expired
// If 403: Insufficient permissions
// If 404: Endpoint not found
// If 500: Server error (check backend logs)
```

### Styling Issues

```javascript
// Check SCSS compilation
// web-admin/src/components/Component.scss must be imported
import './Component.scss';

// Verify class names match
className="expected-class-name"

// Use DevTools inspector
// Right-click → Inspect → Check computed styles
```

---

## 🧪 Testing Procedures

### Unit Test Execution

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd ../web-admin
npm test
```

### Integration Test

```bash
# 1. Start fresh database
npm run reset-db

# 2. Seed test data
npm run seed

# 3. Run API tests
npm run test:integration

# 4. Run UI tests
cd web-admin
npm run test:e2e
```

### Load Testing

```bash
# Install Apache Bench
# Windows: Download from httpd.apache.org
# Mac: brew install httpd
# Linux: sudo apt-get install apache2-utils

# Test endpoint with 1000 requests, 10 concurrent
ab -n 1000 -c 10 \
  -H "Authorization: Bearer TOKEN" \
  http://localhost:5000/api/officers/dashboard-stats

# Expected: Most requests < 500ms
```

---

## 📋 Status Check Procedures

### Daily Health Check

```bash
#!/bin/bash

echo "🔍 STTES Health Check"

# 1. PostgreSQL
echo -n "Database: "
psql -U postgres -d dttes_db -c "SELECT 1" > /dev/null 2>&1 && echo "✅ OK" || echo "❌ FAILED"

# 2. Backend
echo -n "Backend: "
curl -s http://localhost:5000/api/health > /dev/null 2>&1 && echo "✅ OK" || echo "❌ FAILED"

# 3. Frontend
echo -n "Frontend: "
curl -s http://localhost:3000 > /dev/null 2>&1 && echo "✅ OK" || echo "❌ FAILED"

# 4. Auth
echo -n "Authentication: "
curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"officer@example.com","password":"password123"}' | grep token > /dev/null && echo "✅ OK" || echo "❌ FAILED"

# 5. Hash Verification
echo -n "Hash Chain: "
CHALLAN_ID=$(psql -U postgres -d dttes_db -t -c "SELECT id FROM challans LIMIT 1")
TOKEN=$(curl -s -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"password123"}' | grep -o '"token":"[^"]*' | cut -d'"' -f4)
curl -s -H "Authorization: Bearer $TOKEN" \
  "http://localhost:5000/api/admin/audit-logs/$CHALLAN_ID/verify-chain" | grep '"valid":true' > /dev/null && echo "✅ OK" || echo "❌ FAILED"

echo ""
echo "✅ Health check complete"
```

---

## 🆘 Support Resources

### Documentation
- Full docs: `STTES_COMPLETE_DOCUMENTATION.md`
- Quick start: `QUICK_START_UPDATED.md`
- Architecture: `SYSTEM_COMPLETE_SUMMARY.md`
- This guide: `TROUBLESHOOTING.md`

### Tools
- API Testing: Postman (postman.com)
- Database: DBeaver (dbeaver.io)
- Logs: VS Code extension for log formatting
- Monitoring: New Relic or Datadog

### External Resources
- Node.js docs: nodejs.org/docs
- PostgreSQL: postgresql.org/docs
- React: react.dev
- Express: expressjs.com

---

## ✅ Verification Checklist

Before reporting an issue, verify:

- [ ] PostgreSQL is running
- [ ] Backend service started (`npm run dev`)
- [ ] Frontend service started (`npm start`)
- [ ] No port conflicts (5000, 3000)
- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] JWT token is valid and not expired
- [ ] User role has permission for endpoint
- [ ] Browser cache cleared
- [ ] Latest code pulled from repository

---

**Need Help?**
1. Check this troubleshooting guide
2. Review STTES_COMPLETE_DOCUMENTATION.md
3. Check backend logs: `backend/logs/app.log`
4. Test API with curl: `curl http://localhost:5000/api/health`
5. Check browser console (F12)

**Emergency Contact**: Review SYSTEM_COMPLETE_SUMMARY.md Support section

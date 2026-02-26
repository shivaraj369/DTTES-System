# Quick Start Guide - DTTES System

## 5-Minute Setup

### Prerequisites Check
- [x] Node.js 16+ installed (`node --version`)
- [x] PostgreSQL running (`psql --version`)
- [x] Git (`git --version`)

### Step 1: Clone & Install Backend (2 minutes)

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your local database credentials
npm run migrate
```

### Step 2: Start Backend (30 seconds)

```bash
npm run dev
# Server starts on http://localhost:5000
```

### Step 3: Install & Start Web Admin (2 minutes)

```bash
cd ../web-admin
npm install
npm start
# Dashboard opens on http://localhost:3000
```

### Step 4: Test the System (30 seconds)

1. **Login**
   - Email: admin@dttes.gov.in
   - Password: password123

2. **View Dashboard**
   - Check total challans, revenue, and officer performance

3. **Test API**
   ```bash
   curl -X GET http://localhost:5000/health
   # Response: {"status":"API is running", "timestamp":"..."}
   ```

---

## First Challan in 2 Minutes

1. **Get Authorization Token**
   ```bash
   curl -X POST http://localhost:5000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "officer@police.gov",
       "password": "password123"
     }'
   # Save the token returned
   ```

2. **Check Vehicle Details**
   ```bash
   curl -X GET http://localhost:5000/api/vehicles/DL-01-AB-1234 \
     -H "Authorization: Bearer YOUR_TOKEN"
   ```

3. **Create a Challan**
   ```bash
   curl -X POST http://localhost:5000/api/challans \
     -H "Authorization: Bearer YOUR_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "registrationNumber": "DL-01-AB-1234",
       "violationType": "expired_puc",
       "gpsLatitude": 28.7041,
       "gpsLongitude": 77.1025,
       "locationAddress": "Main Street Junction"
     }'
   ```

---

## Database Setup

### Create Sample Data

```bash
psql -U postgres dttes_db << 'EOF'

-- Insert test station
INSERT INTO police_stations (name, location, phone, email)
VALUES ('Traffic Control Station', 'City Center', '011-1234567', 'station@police.gov');

-- Insert test user
INSERT INTO users (email, password_hash, first_name, last_name, phone, role)
VALUES ('officer@police.gov', '$2b$10$...', 'John', 'Doe', '9876543210', 'POLICE');

-- Check data
SELECT * FROM users LIMIT 1;
EOF
```

---

## Mobile Setup (Flutter)

```bash
cd mobile
flutter pub get
flutter run -d android  # or -d iphone for iOS
```

---

## Environment Variables Quick Reference

```env
# Minimum required for local testing
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=dttes_db

JWT_SECRET=dev-secret-key-change-in-production

# Optional for features
GEMINI_API_KEY=sk_test_...
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
EMAIL_USER=noreply@dttes.gov.in
EMAIL_PASSWORD=app_password
```

---

## Troubleshooting Quick Fixes

| Problem | Solution |
|---------|----------|
| Database connection error | Check PostgreSQL is running: `sudo service postgresql status` |
| Port 5000 already in use | Kill existing process: `lsof -ti:5000 \| xargs kill -9` |
| Node modules error | Delete and reinstall: `rm -rf node_modules && npm install` |
| CORS error | Ensure backend is running on port 5000 |
| Missing tables | Run migrations: `npm run migrate` |

---

## Next Steps

1. **Read Full Documentation**: See [README.md](../README.md)
2. **API Reference**: Check [API.md](./API.md)
3. **Deployment**: Review [DEPLOYMENT.md](./DEPLOYMENT.md)
4. **Mobile Development**: Start with Flutter app in `/mobile`
5. **Customize**: Modify `/backend/src/services/` for your needs

---

## Common Tasks

### Add a New Admin User
```bash
npm run ts-node -e "
const ApiService = require('./dist/services/authService');
ApiService.registerUser({
  email: 'admin2@dttes.gov.in',
  password: 'secure123',
  firstName: 'Jane',
  role: 'ADMIN'
});
"
```

### Reset Database
```bash
npm run migrate:reset
npm run seed
```

### View Logs
```bash
# Backend logs
npm run dev

# Admin dashboard errors
npm start  # Check browser console (F12)
```

### Backup Database
```bash
pg_dump -U postgres dttes_db > backup_$(date +%Y%m%d_%H%M%S).sql
```

---

## Resources

- **Backend API Docs**: [API.md](./API.md)
- **Flutter Documentation**: https://flutter.dev/docs
- **Express.js Guide**: https://expressjs.com/
- **React Documentation**: https://react.dev/
- **PostgreSQL Manual**: https://www.postgresql.org/docs/

---

## Support

Having issues? Check:
1. Server logs: `npm run dev`
2. Database status: `psql -U postgres -c "SELECT 1"`
3. API health: `curl http://localhost:5000/health`
4. Browser console (F12) for frontend errors

For detailed help, see TROUBLESHOOTING section in README.md

---

**Estimated Time to Full Setup**: 15-20 minutes
**All Components Working**: ✅ Backend, React Admin, Mobile ready to develop

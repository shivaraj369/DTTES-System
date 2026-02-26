# 🌐 DTTES System - Cloud Deployment Guide

## ONE-TIME SETUP (10 minutes)

### Step 1: Create Supabase Account (FREE Database)
1. Go to https://supabase.com
2. Click **"Start your project"**
3. Sign up with email (or GitHub)
4. Create organization → Create project
5. Wait 2 minutes for project creation
6. In Settings → Database → Copy **Connection String** (URI)

### Step 2: Add Connection to Backend
1. Open `backend/.env`
2. Paste this (replace with your actual Supabase details):
```
DB_HOST=your-project.supabase.co
DB_PORT=5432
DB_NAME=postgres
DB_USER=postgres
DB_PASSWORD=<your-password-from-supabase>
DB_SSL=true
```

3. Run database migrations:
```powershell
cd c:\DTTES-System\backend
npm run migrate
```

### Step 3: Create GitHub Repository  
1. Go to https://github.com/new
2. Create repo: `DTTES-System` (private)
3. In your folder:
```powershell
cd c:\DTTES-System
git config user.email "your-email@gmail.com"
git config user.name "Your Name"
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/DTTES-System.git
git push -u origin main
```

### Step 4: Deploy Backend to Render (FREE)
1. Go to https://render.com
2. Sign up with GitHub
3. Click **New +** → **Web Service**
4. Connect your GitHub repo (`DTTES-System`)
5. Fill in:
   - **Name**: dttes-backend  
   - **Build Command**: `cd backend && npm install && npm run build`
   - **Start Command**: `npm run start`
   - **Region**: Choose closest to you
6. Add environment variables (same as .env)
7. Click **Deploy**
8. **Copy the URL** (e.g., `https://dttes-backend.onrender.com`)

### Step 5: Deploy Frontend to Vercel (FREE)
1. Go to https://vercel.com
2. Sign up with GitHub
3. Click **Add New...** → **Project**
4. Import your GitHub repo
5. Fill in:
   - **Frontend root directory**: `web-admin`
   - **Build Command**: `npm run build`
   - **Environment variables**:
     ```
     REACT_APP_API_URL=https://dttes-backend.onrender.com/api
     ```
6. Click **Deploy**
7. **Copy the Vercel URL** (e.g., `https://dttes.vercel.app`)

---

## ✅ NOW YOUR APP IS LIVE!

- **Officer Login**: https://dttes.vercel.app/officer/login
- **Admin Login**: https://dttes.vercel.app/admin/login
- **API**: https://dttes-backend.onrender.com/api

### Test Credentials
- Officer: `OP001` / `password123`
- Admin: `admin@example.com` / `password123`

---

## 📊 What You Get (FREE Forever)

| Service | Free Tier | Limit |
|---------|-----------|-------|
| **Supabase DB** | PostgreSQL | 500 MB, 2 projects |
| **Render Backend** | 750 free hours/month | Auto-sleep after 15min inactivity |
| **Vercel Frontend** | Unlimited deployments | 100 GB bandwidth/month |

---

## 🔄 Update Your App (Automatic)

Just push to GitHub - everything auto-redeploys:
```powershell
git add .
git commit -m "Fix/update"
git push
# Vercel + Render auto-deploy in 2 minutes!
```

---

## 🚨 If Something Goes Wrong

1. **"Cannot connect to API"**
   - Check Render backend is running: https://dttes-backend.onrender.com/api/health
   - Verify REACT_APP_API_URL in Vercel settings

2. **Database connection fails**
   - Verify Supabase connection string in Render environment variables
   - Ensure DB_SSL=true

3. **Files disappear**
   - Everything is on GitHub - just re-deploy from there
   - Run: `git clone https://github.com/YOUR-USERNAME/DTTES-System.git`

---

## 📌 Quick Links

- **Supabase Console**: https://app.supabase.com
- **Render Dashboard**: https://dashboard.render.com
- **Vercel Dashboard**: https://vercel.com/dashboard
- **GitHub Repo**: https://github.com/YOUR-USERNAME/DTTES-System

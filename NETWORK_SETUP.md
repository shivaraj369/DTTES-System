# 🌐 STTES - NETWORK ACCESSIBLE LIVE SERVER

## Your Machine IP: 192.168.1.118

### ✅ Access From Any Phone on Network

**Officer Portal**: http://192.168.1.118:3000/officer
**Admin Portal**: http://192.168.1.118:3000/admin
**Backend API**: http://192.168.1.118:5000/api

---

## 🚀 SETUP STEPS

### Step 1: Start Backend (Terminal 1)
```bash
cd c:\DTTES-System\backend
set BACKEND_HOST=0.0.0.0
npm run dev
# Should show: Server running on http://0.0.0.0:5000
```

### Step 2: Start Frontend (Terminal 2)
```bash
cd c:\DTTES-System\web-admin
set REACT_APP_API_URL=http://192.168.1.118:5000/api
npm start
# Should show: On Your Network: http://192.168.1.118:3000
```

### Step 3: Copy This Link
```
For Officer:  http://192.168.1.118:3000/officer
For Admin:    http://192.168.1.118:3000/admin
```

### Step 4: Open on Any Phone
1. Connect phone to **same WiFi** as this computer ✅
2. Open browser on phone
3. Paste link: `http://192.168.1.118:3000/officer`
4. Login with credentials
5. Done! 🎉

---

## 📱 TEST ON MULTIPLE DEVICES

### Phone 1 - Officer
```
URL: http://192.168.1.118:3000/officer
Email: officer@example.com
Password: password123
```

### Phone 2 - Admin
```
URL: http://192.168.1.118:3000/admin
Email: admin@example.com
Password: admin123
```

### Phone 3+ - Any Other Device
Same network, any phone = automatic access ✅

---

## ⚠️ IMPORTANT NOTES

### Same WiFi Required
- ✅ All devices must be on **same WiFi network**
- ❌ Different networks won't work
- ✅ Can test on phone + tablet + another computer

### Firewall
- Windows may ask "Allow network access?"
- ✅ Click "Allow" for both private & public
- If blocked, add Node.js to Windows Firewall

### Browser Cache
- If page doesn't load: Hard refresh `Ctrl+F5`
- Clear cookies if login issues: Settings → Clear Cache

### Speed
- Same WiFi: Fast ⚡
- First load: 3-5 seconds (normal)
- Subsequent loads: <1 second

---

## 🔧 TROUBLESHOOTING

### "Cannot connect to server"
✅ Solution:
1. Check if both backend & frontend are running
2. Verify IP address: `ipconfig` (look for IPv4)
3. Confirm same WiFi network
4. Try: `ping 192.168.1.118` from phone's browser
5. Restart both services

### Wrong IP Address
✅ Check your actual IP:
```bash
ipconfig
# Look for: IPv4 Address . . . . . . . . . . : XXX.XXX.X.XXX
```

### Frontend Shows Localhost
✅ Solution:
1. Stop frontend: `Ctrl+C`
2. Set environment variable:
   ```bash
   set REACT_APP_API_URL=http://192.168.1.118:5000/api
   ```
3. Restart: `npm start`

### "Port 3000/5000 already in use"
✅ Solution:
```bash
# Find and kill process
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Then restart
```

---

## 📊 NETWORK TOPOLOGY

```
Your Computer (192.168.1.118)
├── Backend API (3000) ← All phones connect
├── Frontend (3000) ← Officer Portal
└── Admin Dashboard (3000) ← Admin Portal
                     ↓
            WiFi Network
                     ↓
        ┌──────────┬──────────┬──────────┐
        ↓          ↓          ↓          ↓
      Phone1    Phone2    Tablet    Laptop
      (Officer) (Admin)   (Officer) (Admin)
```

---

## ✅ QUICK CHECKLIST

- [ ] Both backend & frontend running
- [ ] Your IP: 192.168.1.118 (or check actual IP)
- [ ] All phones on same WiFi ✅
- [ ] Browser opened on phone
- [ ] Typed: http://192.168.1.118:3000/officer
- [ ] Login credentials ready
- [ ] Refresh page with `Ctrl+F5` if needed
- [ ] Firewall allowed ✅

---

## 🎉 YOU'RE READY!

**All phones on the network can now access STTES:**
- Officer Portal: http://192.168.1.118:3000/officer
- Admin Portal: http://192.168.1.118:3000/admin

**Share the link with your team!** 📱📱📱

---

## 💡 BONUS TIPS

### Create QR Code
- Go to: https://qr-code-generator.com
- Enter: http://192.168.1.118:3000/officer
- Print & share with team
- Scan with phone = instant access

### Fixed IP (Keep Same Address)
- Windows: Settings → Network → Change IP settings
- Set static IP → no more changes!

### Public Access (Beyond WiFi)
- Need ngrok or similar tunnel
- Run: `ngrok http 3000`
- Share public URL with global team

---

**Network Server Running! Everyone Can Now Access STTES! 🌐**

# 🌐 STTES NETWORK ACCESS - QUICK REFERENCE

## YOUR IP ADDRESS: 192.168.1.118

---

## 📱 ACCESS LINKS

### Officer Portal
```
http://192.168.1.118:3000/officer
```

### Admin Portal  
```
http://192.168.1.118:3000/admin
```

### Backend API
```
http://192.168.1.118:5000/api
```

---

## 🔑 TEST CREDENTIALS

### Officer Account
- **Email**: officer@example.com
- **Password**: password123

### Admin Account
- **Email**: admin@example.com
- **Password**: admin123

---

## ⚡ START SERVER (Choose One)

### Windows - Automatic
```batch
cd c:\DTTES-System
start-network-server.bat
```

### Windows - Manual
```bash
# Terminal 1
cd backend && set BACKEND_HOST=0.0.0.0 && npm run dev

# Terminal 2
cd web-admin && set REACT_APP_API_URL=http://192.168.1.118:5000/api && npm start
```

### Linux/Mac
```bash
cd ~/DTTES-System
chmod +x start-network-server.sh
./start-network-server.sh
```

---

## 📋 USAGE CHECKLIST

1. ✅ Connect all phones to **same WiFi**
2. ✅ Start backend & frontend
3. ✅ On phone, open browser
4. ✅ Type: `http://192.168.1.118:3000/officer`
5. ✅ Login with credentials
6. ✅ Use STTES!

---

## 🐛 QUICK FIX

**"Can't connect"?**
1. Verify WiFi connected
2. Verify backend running (check Terminal 1)
3. Verify frontend running (check Terminal 2)
4. Hard refresh phone: `Ctrl+F5`
5. Check firewall allowed Node.js

**"Wrong IP"?**
```bash
ipconfig
# Find: IPv4 Address . . . . . . : [THIS IS YOUR IP]
```

---

## 📝 SHARE THIS

**Copy to team:**

```
STTES Network Access Ready!

Officer Portal: http://192.168.1.118:3000/officer
Admin Portal:   http://192.168.1.118:3000/admin

Credentials:
- Officer: officer@example.com / password123
- Admin:   admin@example.com / admin123

Instructions:
1. Connect phone to same WiFi as computer
2. Open browser
3. Paste link above
4. Login
5. Done!
```

---

## 🎉 EVERYONE CAN ACCESS NOW!

**Multiple users, multiple phones, simultaneously!** ✅

---

**Status**: ✅ Live Server Running on 192.168.1.118
**Ready**: ✅ Multi-phone access enabled
**Teams**: ✅ Ready to collaborate

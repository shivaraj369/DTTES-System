#!/bin/bash

# ========================================
# STTES Network Live Server Setup
# Starts both backend and frontend for network access
# ========================================

clear
echo ""
echo "============================================"
echo "  STTES - NETWORK LIVE SERVER"
echo "============================================"
echo ""

# Get IP address (Mac/Linux)
if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS
    IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -1)
else
    # Linux
    IP=$(hostname -I | awk '{print $1}')
fi

echo "Your Computer IP: $IP"
echo ""
echo "Access from any phone:"
echo "  - Officer: http://$IP:3000/officer"
echo "  - Admin:   http://$IP:3000/admin"
echo "  - API:     http://$IP:5000/api"
echo ""

# Check if ports are already in use
if netstat -tuln 2>/dev/null | grep -q ":3000"; then
    echo "WARNING: Port 3000 already in use!"
    echo ""
fi

if netstat -tuln 2>/dev/null | grep -q ":5000"; then
    echo "WARNING: Port 5000 already in use!"
    echo ""
fi

echo "Starting STTES Network Server..."
echo ""

# Start backend
echo "[1/2] Starting Backend API..."
cd "$(dirname "$0")/backend"
export BACKEND_HOST=0.0.0.0
npm run dev &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start frontend in a new terminal (macOS) or same terminal (Linux)
echo "[2/2] Starting Frontend..."
cd "$(dirname "$0")/web-admin"
export REACT_APP_API_URL="http://$IP:5000/api"

if [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS: open in new terminal
    open -a Terminal "$PWD/npm-start.sh"
    echo "npm start"
else
    # Linux: can choose behavior
    npm start &
fi

echo ""
echo "============================================"
echo "Network Server Started!"
echo "============================================"
echo ""
echo "Open on any phone connected to this WiFi:"
echo "  http://$IP:3000/officer"
echo "  http://$IP:3000/admin"
echo ""
echo "Test Credentials:"
echo "  Officer: officer@example.com / password123"
echo "  Admin:   admin@example.com / admin123"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Keep script running
wait

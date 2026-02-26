<#
Start script for DTTES-System (Windows PowerShell)

Usage (recommended as Administrator):
  cd C:\path\to\DTTES-System
  .\start_all.ps1

This will install dependencies, build the frontend, serve it on port 3000, start the backend on port 5000,
and attempt to add firewall rules for those ports if running elevated.
#>

function Ensure-Node {
    if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
        Write-Error "Node.js not found. Install Node.js LTS from https://nodejs.org/ and re-run this script."
        exit 1
    }
}

function Open-FirewallPorts {
    param([int[]]$Ports)
    foreach ($p in $Ports) {
        Write-Host "Adding firewall rule for port $p (TCP)"
        netsh advfirewall firewall add rule name="DTTES Allow $p" dir=in action=allow protocol=TCP localport=$p | Out-Null
    }
}

Set-Location -Path $PSScriptRoot
Ensure-Node

Write-Host "Installing backend dependencies..."
Push-Location backend
if (-not (Test-Path node_modules)) { npm install } else { Write-Host "backend node_modules exists - skipping npm install" }
Pop-Location

Write-Host "Installing frontend dependencies (may use --legacy-peer-deps)..."
Push-Location web-admin
if (-not (Test-Path node_modules)) { npm install --legacy-peer-deps } else { Write-Host "web-admin node_modules exists - skipping npm install" }

Write-Host "Building frontend..."
npm run build

Write-Host "Serving frontend build on port 3000 (using npx serve)..."
# start serve in background
Start-Process -FilePath "powershell" -ArgumentList "-NoProfile -WindowStyle Hidden -Command npx serve -s build -l 3000" -WorkingDirectory (Get-Location)
Pop-Location

Write-Host "Starting backend (dev mode)..."
Start-Process -FilePath "powershell" -ArgumentList "-NoProfile -WindowStyle Hidden -Command cd backend; npm run dev" -WorkingDirectory (Get-Location)

if (([bool] (net session 2>$null))) {
    Write-Host "Running elevated — opening firewall ports 3000 and 5000"
    Open-FirewallPorts -Ports @(3000,5000)
} else {
    Write-Host "Not running as Administrator — firewall rules not added. To allow external access, run this script as Administrator or add rules manually:"
    Write-Host "  netsh advfirewall firewall add rule name=\"DTTES Allow 3000\" dir=in action=allow protocol=TCP localport=3000"
    Write-Host "  netsh advfirewall firewall add rule name=\"DTTES Allow 5000\" dir=in action=allow protocol=TCP localport=5000"
}

Write-Host "All done. Frontend: http://localhost:3000  Backend: http://localhost:5000"
Write-Host "If you want the LAN address to be reachable, make sure the host firewall rules are in place and the client is on the same network."

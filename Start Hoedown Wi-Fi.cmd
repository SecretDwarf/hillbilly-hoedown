@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js 22 or 24 is required. Install the Windows LTS from https://nodejs.org/ and try again.
  pause
  exit /b 1
)
node.exe -e "if(+process.versions.node.split('.')[0]<22)process.exit(1)"
if errorlevel 1 (
  echo Please update to Node.js 22 or 24, then try again.
  pause
  exit /b 1
)
echo Use trusted home Wi-Fi only. Do not expose this server to the internet.
echo If Windows Firewall asks, allow Node.js on Private networks only.
node.exe tools\windows-playtest\server.mjs --lan
if errorlevel 1 pause

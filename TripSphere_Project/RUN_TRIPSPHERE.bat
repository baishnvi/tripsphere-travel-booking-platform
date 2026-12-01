@echo off
title TripSphere
cd /d "%~dp0"

echo.
echo  Starting TripSphere...
echo  Website : http://localhost:3000
echo  API     : http://localhost:5000
echo.

start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 6; Start-Process 'http://localhost:3000'"

call npm run dev
pause

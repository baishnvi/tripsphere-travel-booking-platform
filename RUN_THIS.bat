@echo off
echo ==========================================
echo TripSphere Project - Running Setup
echo ==========================================
echo.
echo 1. Starting Server (Node.js/Express)...
cd "C:\Users\giriv\Downloads\project11\TripSphere_Project"
node server\index.js
echo Server running on http://localhost:5000
echo.
echo 2. Starting Client (React)...
cd "C:\Users\giriv\Downloads\project11\TripSphere_Project\client"
echo "Note: React scripts may need: npm install react-scripts@5 --force"
echo "Or open browser to http://localhost:3000 manually"
echo.
echo ==========================================
echo TripSphere Application Ready!
echo Open browser to: http://localhost:3000
echo ==========================================
pause
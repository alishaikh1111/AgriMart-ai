@echo off
echo ========================================================
echo   STARTING AGRIAMART AI: FULL-STACK PLATFORM
echo   "Smart Farming, Better Future."
echo ========================================================

echo.
echo [1/2] Starting AI Crop Doctor FastAPI Microservice (Port 8000)...
start "Agriamart AI - Crop Doctor (Port 8000)" cmd /k "cd ai_service && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

echo.
echo [2/2] Starting Node.js / Express Core Backend & Frontend (Port 5000)...
start "Agriamart AI - Core Server (Port 5000)" cmd /k "cd backend && node server.js"

echo.
echo ========================================================
echo   AGRIAMART AI PLATFORM READY!
echo.
echo   Interactive Web App:  http://127.0.0.1:5000
echo   AI Crop Doctor API:   http://127.0.0.1:8000/docs
echo.
echo   Demo Accounts:
echo   - Admin:    admin@agriamart.ai    / AdminPassword@2026
echo   - Farmer:   farmer@agriamart.ai   / FarmerPassword@2026
echo   - Seller:   seller@agriamart.ai   / SellerPassword@2026
echo   - Customer: customer@agriamart.ai / CustomerPassword@2026
echo ========================================================
pause

# Agriamart AI - PowerShell Platform Launcher
Write-Host "========================================================" -ForegroundColor Green
Write-Host "  STARTING AGRIAMART AI: FULL-STACK PLATFORM" -ForegroundColor Green
Write-Host "  'Smart Farming, Better Future.'" -ForegroundColor Yellow
Write-Host "========================================================" -ForegroundColor Green

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Start AI Microservice
Write-Host "`n[1/2] Starting AI Crop Doctor FastAPI Microservice (Port 8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\ai_service'; python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

# 2. Start Node.js Backend & Frontend Server
Write-Host "`n[2/2] Starting Node.js / Express Core Server (Port 5000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\backend'; node server.js"

Start-Sleep -Seconds 2
Write-Host "`n========================================================" -ForegroundColor Green
Write-Host "  AGRIAMART AI PLATFORM READY!" -ForegroundColor Green
Write-Host "  Interactive Web App:  http://127.0.0.1:5000" -ForegroundColor White
Write-Host "  AI Crop Doctor API:   http://127.0.0.1:8000/docs" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Green

Start-Process "http://127.0.0.1:5000"

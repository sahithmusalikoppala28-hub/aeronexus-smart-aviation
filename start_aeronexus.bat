@echo off
title AeroNexus Server (Port 5000)
echo Starting AeroNexus Flask Backend + Web Dashboard...
cd /d c:\Users\DELL\.antigravity-ide\backend

if exist "venv312\Scripts\python.exe" (
    "venv312\Scripts\python.exe" app.py
) else if exist "venv\Scripts\python.exe" (
    "venv\Scripts\python.exe" app.py
) else (
    python app.py
)
pause

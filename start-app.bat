@echo off
title Salon Studio Pro
echo ========================================================
echo   SALON STUDIO PRO
echo   Pricing ^& Profitability Workspace
echo ========================================================
echo.
cd /d "%~dp0"

if not exist node_modules (
  echo First run detected - installing app files.
  echo This needs internet and takes a few minutes. Please wait...
  echo.
  call npm ci
  if errorlevel 1 (
    echo.
    echo Installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)

echo Starting the local server...
echo The app will open in your browser in a few seconds.
echo.
echo (Keep this window open while using the web app)
echo To stop the app anytime, close this window.
echo.

call npm run dev -- --open
pause

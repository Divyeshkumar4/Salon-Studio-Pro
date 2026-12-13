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

node scripts\start-app.mjs
if errorlevel 1 (
  echo.
  echo Could not open the local workspace. Your browser records are unchanged.
  pause
  exit /b 1
)

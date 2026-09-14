@echo off
title Salon Studio Pro - Shiv Unisex Salon
echo ========================================================
echo   SALON STUDIO PRO - Shiv Unisex Salon Edition
echo   Pricing ^& Profitability Workspace
echo ========================================================
echo.
echo Starting the local server on your PC...
echo Opening http://localhost:3000 in your browser...
echo.
echo (Keep this window open while using the web app)
echo To stop the app anytime, close this window.
echo.
cd /d "%~dp0"
start http://localhost:3000
npm run dev
pause

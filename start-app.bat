@echo off
title Shiv Unisex Salon - Pricing App
echo ========================================================
echo   SHIV UNISEX SALON - PRICING & PROFIT ENGINE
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

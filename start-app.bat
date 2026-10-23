@echo off
title Salon Studio Pro - Shiv Unisex Salon
echo ========================================================
echo   SALON STUDIO PRO - Shiv Unisex Salon Edition
echo   Pricing ^& Profitability Workspace
echo ========================================================
echo.
cd /d "%~dp0"

if not exist node_modules (
  echo First run detected - installing app files.
  echo This needs internet and takes a few minutes. Please wait...
  echo.
  call npm install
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

rem Open the browser AFTER the server has had time to start
start "" cmd /c "timeout /t 6 /nobreak >nul && start http://localhost:3000"

call npm run dev
pause

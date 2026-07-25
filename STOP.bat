@echo off
title AI Resume Analyzer — Stopping
echo.
echo  Stopping AI Resume Analyzer servers...
echo.

:: Kill Flask backend (port 5000)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5000" 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)

:: Kill React dev server (port 3000)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)

echo  All servers stopped.
echo.
timeout /t 2 /nobreak >nul

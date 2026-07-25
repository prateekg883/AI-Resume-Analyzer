@echo off
title AI Resume Analyzer
color 0A
cls

echo.
echo  ==========================================
echo    AI Resume Analyzer  ^|  Starting...
echo    AI Powered Career Intelligence Platform
echo  ==========================================
echo.

:: ── Paths ──────────────────────────────────────────────────────────────────
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"
set "PYTHON=%BACKEND%\venv\Scripts\python.exe"
set "PIP=%BACKEND%\venv\Scripts\pip.exe"

:: ── Python check ───────────────────────────────────────────────────────────
python --version >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Python not found.
    echo  Download from: https://python.org/downloads
    echo.
    pause
    exit /b 1
)

:: ── Node check ─────────────────────────────────────────────────────────────
node --version >nul 2>&1
if errorlevel 1 (
    echo  [ERROR] Node.js not found.
    echo  Download from: https://nodejs.org
    echo.
    pause
    exit /b 1
)

:: ── Create venv if missing ─────────────────────────────────────────────────
if not exist "%PYTHON%" (
    echo  [1/4] Creating Python virtual environment...
    python -m venv "%BACKEND%\venv"
    echo        Done.
) else (
    echo  [1/4] Virtual environment found.
)

:: ── Install Python packages if Flask missing ───────────────────────────────
if not exist "%BACKEND%\venv\Lib\site-packages\flask" (
    echo  [2/4] Installing Python packages ^(first run - takes ~2 min^)...
    "%PIP%" install -r "%BACKEND%\requirements.txt" -q --no-warn-script-location
    "%PYTHON%" -m pip install https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl -q
    "%PYTHON%" -c "import nltk; nltk.download('stopwords',quiet=True); nltk.download('punkt',quiet=True)"
    echo        Done.
) else (
    echo  [2/4] Python packages ready.
)

:: ── Install npm packages if missing ───────────────────────────────────────
if not exist "%FRONTEND%\node_modules\react" (
    echo  [3/4] Installing frontend packages ^(first run - takes ~1 min^)...
    pushd "%FRONTEND%"
    call npm install --silent 2>nul
    popd
    echo        Done.
) else (
    echo  [3/4] Frontend packages ready.
)

:: ── Kill anything already on ports 3000 / 5000 ────────────────────────────
echo  [4/4] Launching servers...
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":5000 "') do taskkill /PID %%a /F >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon 2^>nul ^| findstr ":3000 "') do taskkill /PID %%a /F >nul 2>&1

:: ── Start Flask backend ────────────────────────────────────────────────────
start "Flask Backend :5000" cmd /k "color 0B && title Flask Backend :5000 && cd /d "%BACKEND%" && venv\Scripts\python.exe app.py"

:: Wait for Flask to be ready
timeout /t 4 /nobreak >nul

:: ── Start React frontend (BROWSER=none in .env stops CRA from auto-opening) ─
start "React Frontend :3000" cmd /k "color 0D && title React Frontend :3000 && cd /d "%FRONTEND%" && npm start"

:: ── Open browser ───────────────────────────────────────────────────────────
echo.
echo  Waiting for React to compile ^(~15 seconds^)...
timeout /t 15 /nobreak >nul
start "" "http://localhost:3000"

echo.
echo  ==========================================
echo   AI Resume Analyzer is running!
echo.
echo   Frontend : http://localhost:3000
echo   Backend  : http://localhost:5000/api/health
echo.
echo   To stop: close the two server windows
echo   or run STOP.bat
echo  ==========================================
echo.
exit

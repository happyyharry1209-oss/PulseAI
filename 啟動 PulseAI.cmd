@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 22.21 or later.
  pause
  exit /b 1
)
if not exist "node_modules\tsx\package.json" (
  call npm ci
  if errorlevel 1 goto failed
)
if not exist "dist\index.html" (
  call npm run build
  if errorlevel 1 goto failed
)
echo PulseAI - http://localhost:4173/
echo Keep this window open for live updates. Ctrl+C to stop.
call npm start
if not errorlevel 1 exit /b 0
:failed
echo If PulseAI is already running, open http://localhost:4173/
pause
exit /b 1

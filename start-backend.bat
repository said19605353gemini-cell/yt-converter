@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [HATA] Node.js bulunamadi. Lutfen Node.js 18+ yukleyin: https://nodejs.org/
  pause
  exit /b 1
)

echo [YT-Converter] Gerekli araclar kontrol ediliyor (yt-dlp & ffmpeg)...
node server\setup-tools.mjs
if errorlevel 1 (
  echo [HATA] Arac kurulumu basarisiz oldu.
  pause
  exit /b 1
)

echo.
echo [YT-Converter] Sunucu baslatiliyor...
echo Tarayicidan veya GitHub Pages sitesinden http://localhost:8787 ile baglanabilirsiniz.
echo.
node server\index.js
pause

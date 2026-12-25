@echo off
rem Lanzador de "La familia dice: Navidad" para Windows: doble clic en este archivo.
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Falta Node.js, el programa que hace funcionar el juego.
  echo   Descarga la version LTS de https://nodejs.org, instalala y vuelve a abrir este archivo.
  echo.
  start "" https://nodejs.org/es/download
  pause
  exit /b 1
)
node -e "process.exit(parseInt(process.versions.node) < 18 ? 1 : 0)"
if errorlevel 1 (
  echo.
  echo   Tu Node.js es muy viejo: el juego necesita la version 18 o mas nueva.
  echo   Actualizalo desde https://nodejs.org y vuelve a abrir este archivo.
  echo.
  pause
  exit /b 1
)

echo.
echo   Arrancando La familia dice: Navidad. Deja esta ventana abierta mientras juegan.
node server.js --abrir
pause

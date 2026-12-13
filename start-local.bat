@echo off
rem Runs the Fahrenheit website locally in Docker (no Node install needed).
rem Website: http://localhost:3000   Admin: http://localhost:3000/admin
setlocal EnableDelayedExpansion
cd /d "%~dp0"
set "LOG=%~dp0local-setup.log"
echo [%date% %time%] starting > "%LOG%"

rem 1) Docker Desktop
docker info >nul 2>&1 && goto dockerok
echo Starting Docker Desktop...
echo Starting Docker Desktop >> "%LOG%"
if exist "%ProgramFiles%\Docker\Docker\Docker Desktop.exe" start "" "%ProgramFiles%\Docker\Docker\Docker Desktop.exe"
set /a tries=0
:waitdocker
docker info >nul 2>&1 && goto dockerok
set /a tries+=1
if !tries! geq 72 (echo FAILED: Docker Desktop did not start within 6 minutes>> "%LOG%" & echo Docker Desktop did not start. Open it manually and run this again. & goto end)
timeout /t 5 /nobreak >nul
goto waitdocker
:dockerok
echo Docker is running>> "%LOG%"

rem 2) Start database + website container
echo Starting the website (first run downloads packages, 5-10 minutes)...
docker compose --profile dev up -d >> "%LOG%" 2>&1
if errorlevel 1 (echo FAILED: docker compose up>> "%LOG%" & echo Could not start containers - see local-setup.log & goto end)

rem 3) Wait until the site answers
set /a tries=0
:waitsite
set "CODE="
for /f %%c in ('curl.exe -s -o nul -w "%%{http_code}" --max-time 60 http://localhost:3000/en 2^>nul') do set "CODE=%%c"
if "!CODE!"=="200" goto ready
set /a tries+=1
if !tries! geq 120 (echo FAILED: site did not come up within 20 minutes>> "%LOG%" & goto dumplogs)
timeout /t 10 /nobreak >nul
goto waitsite

:ready
echo READY http://localhost:3000>> "%LOG%"
echo.
echo READY - opening http://localhost:3000   (admin: http://localhost:3000/admin)
start "" http://localhost:3000
start "" http://localhost:3000/admin

:dumplogs
docker compose --profile dev logs --no-color --tail 200 dev > "%~dp0local-dev-output.log" 2>&1

:end
echo [%date% %time%] finished>> "%LOG%"
echo.
echo Stop it later with:  docker compose --profile dev down
pause

@echo off
setlocal EnableExtensions
chcp 65001 >nul
title JARVIS // UI Development Core

for /f "delims=" %%E in ('echo prompt $E^| cmd') do set "ESC=%%E"

:: Jarvis Orange-Amber (#FF9500) with darker shadow (#9A5200)
set "C_BANNER=%ESC%[38;2;255;149;0m"
set "C_SHADOW=%ESC%[38;2;154;82;0m"
set "C_DIM=%ESC%[38;2;148;163;184m"
set "C_OK=%ESC%[38;2;16;185;129m"
set "C_WARN=%ESC%[38;2;245;158;11m"
set "C_ERR=%ESC%[38;2;239;68;68m"
set "C_BOLD=%ESC%[1m"
set "C_RST=%ESC%[0m"

:: Always run from this script's own folder
cd /d "%~dp0"
set "ROOT=%~dp0"

call :DRAW_BANNER

if not exist "src-tauri\Cargo.toml" (
    echo %C_ERR%  [ERROR] src-tauri\Cargo.toml not found next to this script.%C_RST%
    goto :FAIL
)

where cargo >nul 2>&1
if errorlevel 1 (
    echo %C_ERR%  [ERROR] Cargo not found. Install Rust or reopen the terminal.%C_RST%
    goto :FAIL
)

echo   %C_DIM%[1/2]%C_RST% Syncing frontend files...

if exist dist rmdir /s /q dist
if exist dist goto :DIST_LOCKED
mkdir dist

copy /Y "..\desktop.html" "dist\desktop.html" >nul || goto :COPY_FAIL
xcopy "..\jarvis" "dist\jarvis\" /E /I /Y /Q >nul || goto :COPY_FAIL
xcopy "..\onboarding" "dist\onboarding\" /E /I /Y /Q >nul || goto :COPY_FAIL
xcopy "..\panel" "dist\panel\" /E /I /Y /Q >nul || goto :COPY_FAIL

echo   %C_OK%[  OK ]%C_RST% Frontend updated.
echo.
echo   %C_DIM%[2/2]%C_RST% Building and launching JARVIS...
echo %C_DIM%  ──────────────────────────────────────────────────────%C_RST%
echo.

cd src-tauri
:: Hide lint warnings without touching source code. Errors still show.
set "CARGO_BUILD_WARNINGS=allow"
cargo run
if errorlevel 1 (
    echo.
    echo %C_ERR%  [ERROR] JARVIS build failed or the app crashed. Check the log above.%C_RST%
    goto :FAIL
)

echo.
echo   %C_WARN%[OFFLINE]%C_RST% JARVIS has closed.
pause
exit /b 0

:DIST_LOCKED
echo %C_ERR%  [ERROR] Could not delete dist. Close JARVIS or anything using that folder.%C_RST%
goto :FAIL

:COPY_FAIL
echo %C_ERR%  [ERROR] Frontend copy failed.%C_RST%

:FAIL
echo.
pause
exit /b 1

:DRAW_BANNER
cls
echo.
echo      %C_BANNER%██%C_SHADOW%╗ %C_BANNER%█████%C_SHADOW%╗ %C_BANNER%██████%C_SHADOW%╗ %C_BANNER%██%C_SHADOW%╗   %C_BANNER%██%C_SHADOW%╗%C_BANNER%██%C_SHADOW%╗%C_BANNER%███████%C_SHADOW%╗%C_RST%
echo      %C_BANNER%██%C_SHADOW%║%C_BANNER%██%C_SHADOW%╔══%C_BANNER%██%C_SHADOW%╗%C_BANNER%██%C_SHADOW%╔══%C_BANNER%██%C_SHADOW%╗%C_BANNER%██%C_SHADOW%║   %C_BANNER%██%C_SHADOW%║%C_BANNER%██%C_SHADOW%║%C_BANNER%██%C_SHADOW%╔════╝%C_RST%
echo      %C_BANNER%██%C_SHADOW%║%C_BANNER%███████%C_SHADOW%║%C_BANNER%██████%C_SHADOW%╔╝%C_BANNER%██%C_SHADOW%║   %C_BANNER%██%C_SHADOW%║%C_BANNER%██%C_SHADOW%║%C_BANNER%███████%C_SHADOW%╗%C_RST%
echo %C_BANNER%██   ██%C_SHADOW%║%C_BANNER%██%C_SHADOW%╔══%C_BANNER%██%C_SHADOW%║%C_BANNER%██%C_SHADOW%╔══%C_BANNER%██%C_SHADOW%╗╚%C_BANNER%██%C_SHADOW%╗ %C_BANNER%██%C_SHADOW%╔╝%C_BANNER%██%C_SHADOW%║╚════%C_BANNER%██%C_SHADOW%║%C_RST%
echo %C_SHADOW%╚%C_BANNER%█████%C_SHADOW%╔╝%C_BANNER%██%C_SHADOW%║  %C_BANNER%██%C_SHADOW%║%C_BANNER%██%C_SHADOW%║  %C_BANNER%██%C_SHADOW%║ ╚%C_BANNER%████%C_SHADOW%╔╝ %C_BANNER%██%C_SHADOW%║%C_BANNER%███████%C_SHADOW%║%C_RST%
echo  %C_SHADOW%╚════╝ ╚═╝  ╚═╝╚═╝  ╚═╝  ╚═══╝  ╚═╝╚══════╝%C_RST%
echo %C_DIM%  UI Development Mode  ^|  Path: %C_BOLD%%ROOT%%C_RST%
echo %C_DIM%  ──────────────────────────────────────────────────────%C_RST%
echo.
exit /b 0
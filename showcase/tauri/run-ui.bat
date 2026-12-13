
@echo off
title JARVIS // UI DEVELOPMENT MODE

echo.
echo  ========================================
echo       JARVIS - UI DEVELOPMENT MODE
echo  ========================================
echo.

echo [1/2] Updating frontend files...

if exist dist rmdir /s /q dist
mkdir dist

copy /Y ..\desktop.html dist\desktop.html >nul
xcopy ..\jarvis dist\jarvis\ /E /I /Y >nul
xcopy ..\onboarding dist\onboarding\ /E /I /Y >nul
xcopy ..\panel dist\panel\ /E /I /Y >nul

if errorlevel 1 (
    echo.
    echo ERROR: Frontend copy failed!
    pause
    exit /b 1
)

echo [OK] Frontend updated.
echo.
echo [2/2] Launching Jarvis...
echo.

cd src-tauri
cargo run

echo.
echo Jarvis has closed.
pause

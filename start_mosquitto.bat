@echo off
echo ========================================
echo Starting Mosquitto MQTT Broker
echo ========================================
echo.

net start mosquitto

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✓ Mosquitto started successfully!
    echo.
    echo Checking port binding...
    netstat -an | findstr "1883"
    echo.
    echo ========================================
    echo ✓ Ready! Now restart your Node.js server
    echo ========================================
) else (
    echo.
    echo ✗ Failed to start Mosquitto
    echo   Error code: %ERRORLEVEL%
    echo.
    if %ERRORLEVEL% EQU 5 (
        echo ⚠️  Access Denied - Run this file as Administrator:
        echo   1. Right-click start_mosquitto.bat
        echo   2. Select "Run as administrator"
    )
    if %ERRORLEVEL% EQU 1056 (
        echo ℹ️  Mosquitto is already running
    )
)

echo.
pause

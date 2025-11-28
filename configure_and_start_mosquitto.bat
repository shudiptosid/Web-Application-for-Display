@echo off
echo ========================================
echo Mosquitto Configuration and Start
echo ========================================
echo.
echo This script will:
echo 1. Stop Mosquitto (if running)
echo 2. Backup current config
echo 3. Apply network configuration
echo 4. Start Mosquitto
echo.
echo ⚠️  YOU MUST RUN THIS AS ADMINISTRATOR
echo.
pause

echo.
echo [1/4] Stopping Mosquitto...
net stop mosquitto 2>nul
if %ERRORLEVEL% EQU 0 (
    echo ✓ Mosquitto stopped
) else (
    if %ERRORLEVEL% EQU 1062 (
        echo ℹ️  Mosquitto was not running
    ) else (
        echo ℹ️  Continue anyway...
    )
)

echo.
echo [2/4] Backing up configuration...
if exist "C:\Program Files\mosquitto\mosquitto.conf" (
    copy /Y "C:\Program Files\mosquitto\mosquitto.conf" "C:\Program Files\mosquitto\mosquitto.conf.backup" >nul
    echo ✓ Backup created
) else (
    echo ⚠️  Original config not found
)

echo.
echo [3/4] Applying new configuration...
if exist "%~dp0mosquitto_config.conf" (
    copy /Y "%~dp0mosquitto_config.conf" "C:\Program Files\mosquitto\mosquitto.conf" >nul
    echo ✓ Configuration updated
) else (
    echo ✗ mosquitto_config.conf not found in current directory!
    echo   Looking in: %~dp0
    pause
    exit /b 1
)

echo.
echo [4/4] Starting Mosquitto...
net start mosquitto
if %ERRORLEVEL% EQU 0 (
    echo ✓ Mosquitto started successfully!
) else (
    echo ✗ Failed to start Mosquitto
    echo   Check: C:\Program Files\mosquitto\mosquitto.log
    pause
    exit /b 1
)

echo.
echo ========================================
echo Verifying configuration...
echo ========================================
timeout /t 2 /nobreak >nul

netstat -an | findstr "1883"

echo.
echo ========================================
echo ✓ Configuration Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Look for "0.0.0.0:1883" in the output above
echo 2. Restart your Node.js server
echo 3. Reset your ESP32
echo.
pause

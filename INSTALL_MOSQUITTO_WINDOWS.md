# 🦟 Installing Mosquitto MQTT Broker on Windows

Quick guide to install and run Mosquitto MQTT broker on Windows.

## Option 1: Download and Install (Recommended)

### 1. Download Mosquitto

Visit: **https://mosquitto.org/download/**

Download: **mosquitto-x.x.x-install-windows-x64.exe**

### 2. Install

1. Run the installer
2. Follow installation wizard
3. Default installation path: `C:\Program Files\mosquitto`

### 3. Start Mosquitto Service

**Option A: Start as Windows Service**

```powershell
# Start service
net start mosquitto

# Check service status
sc query mosquitto
```

**Option B: Run Manually**

```powershell
# Navigate to Mosquitto directory
cd "C:\Program Files\mosquitto"

# Run Mosquitto
.\mosquitto.exe -v
```

### 4. Verify Installation

Open new PowerShell window:

```powershell
# Test MQTT broker
mosquitto_sub -t "test/topic" -v
```

In another PowerShell window:

```powershell
# Publish test message
mosquitto_pub -t "test/topic" -m "Hello MQTT"
```

You should see "Hello MQTT" in the first window!

---

## Option 2: Using Chocolatey (If you have Chocolatey)

```powershell
# Install Chocolatey first (if needed)
# Visit: https://chocolatey.org/install

# Install Mosquitto
choco install mosquitto

# Start service
net start mosquitto
```

---

## Option 3: Using Docker (If you have Docker Desktop)

```powershell
# Pull Mosquitto image
docker pull eclipse-mosquitto

# Run Mosquitto container
docker run -d -p 1883:1883 --name mosquitto eclipse-mosquitto

# Verify it's running
docker ps
```

---

## After Installation

### Start Your Application

```powershell
# Navigate to your project
cd "C:\Users\shudi\Desktop\Web Application for Display"

# Start the server
npm start
```

You should now see:

```
✅ Connected to MQTT broker
```

---

## Troubleshooting

### "mosquitto.exe is not recognized"

**Solution:** Add Mosquitto to PATH

1. Open System Properties → Environment Variables
2. Edit "Path" variable
3. Add: `C:\Program Files\mosquitto`
4. Restart PowerShell

### "Access Denied" when starting service

**Solution:** Run PowerShell as Administrator

```powershell
# Right-click PowerShell → Run as Administrator
net start mosquitto
```

### Port 1883 already in use

**Solution:** Find and stop the process

```powershell
# Find process using port 1883
netstat -ano | findstr :1883

# Kill the process (replace PID)
taskkill /PID <PID> /F
```

### Mosquitto won't start

**Solution:** Check configuration

```powershell
# Navigate to Mosquitto folder
cd "C:\Program Files\mosquitto"

# Test configuration
.\mosquitto.exe -c mosquitto.conf -v
```

---

## Quick Commands Reference

```powershell
# Start Mosquitto service
net start mosquitto

# Stop Mosquitto service
net stop mosquitto

# Check service status
sc query mosquitto

# Subscribe to all topics (testing)
mosquitto_sub -t "#" -v

# Publish test message
mosquitto_pub -t "test" -m "Hello"

# Run manually (verbose mode)
mosquitto -v
```

---

## Configuration File Location

Default: `C:\Program Files\mosquitto\mosquitto.conf`

### Basic Configuration (mosquitto.conf)

```conf
# Allow anonymous connections (for testing)
listener 1883
allow_anonymous true

# Enable logging
log_dest file C:/Program Files/mosquitto/mosquitto.log
log_type all
```

After editing, restart service:

```powershell
net stop mosquitto
net start mosquitto
```

---

## Firewall Configuration

If you need external access:

```powershell
# Allow port 1883 through firewall
netsh advfirewall firewall add rule name="MQTT" dir=in action=allow protocol=TCP localport=1883
```

---

## Verify Everything Works

### Test 1: Broker Running

```powershell
mosquitto_sub -t "test" -v
```

(Should connect without errors)

### Test 2: Publish/Subscribe

Terminal 1:

```powershell
mosquitto_sub -t "school/classroom/class01/display" -v
```

Terminal 2:

```powershell
mosquitto_pub -t "school/classroom/class01/display" -m "{\"text\":\"Test\",\"brightness\":8,\"duration\":0}" -r
```

### Test 3: Start Your App

```powershell
cd "C:\Users\shudi\Desktop\Web Application for Display"
npm start
```

Should show: ✅ Connected to MQTT broker

---

## Uninstall Mosquitto

If you need to remove it:

```powershell
# Stop service
net stop mosquitto

# Uninstall via Control Panel
# Or using Chocolatey
choco uninstall mosquitto
```

---

## Next Steps

Once Mosquitto is running:

1. ✅ Start your Node.js server: `npm start`
2. ✅ Access dashboard: http://localhost:3000
3. ✅ Configure ESP32 devices
4. ✅ Test device communication

---

**Need help? Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)**

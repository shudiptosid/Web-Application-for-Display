# 🔧 Troubleshooting Guide

Common issues and solutions for the ESP32 Classroom Display Controller.

## Table of Contents

1. [Server Issues](#server-issues)
2. [MQTT Issues](#mqtt-issues)
3. [ESP32 Device Issues](#esp32-device-issues)
4. [Dashboard Issues](#dashboard-issues)
5. [Network Issues](#network-issues)

---

## Server Issues

### ❌ "Cannot find module 'express'"

**Problem:** Missing dependencies

**Solution:**

```bash
npm install
```

### ❌ "Port 3000 is already in use"

**Problem:** Another process is using port 3000

**Solution 1:** Change port in `.env`

```env
PORT=3001
```

**Solution 2:** Kill the process

```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux
lsof -ti:3000 | xargs kill
```

### ❌ "ECONNREFUSED" when starting server

**Problem:** Cannot connect to MQTT broker

**Solution:**

1. Check if Mosquitto is running

   ```bash
   # Windows
   sc query mosquitto

   # Linux
   sudo systemctl status mosquitto
   ```

2. Start Mosquitto

   ```bash
   # Windows
   net start mosquitto

   # Linux
   sudo systemctl start mosquitto
   ```

3. Verify MQTT_BROKER in `.env`
   ```env
   MQTT_BROKER=mqtt://localhost:1883
   ```

### ❌ Server crashes immediately

**Problem:** Configuration error

**Solution:**

1. Check `.env` file exists
2. Review server logs
3. Ensure all required fields in `.env`

---

## MQTT Issues

### ❌ "Failed to subscribe to status topics"

**Problem:** MQTT connection issues

**Solution:**

```bash
# Test MQTT broker
mosquitto_sub -t "school/classroom/#" -v

# If this fails, restart broker
sudo systemctl restart mosquitto
```

### ❌ Messages not reaching devices

**Problem:** Topic mismatch or MQTT not connected

**Solution:**

1. Check topic format in ESP32 code
2. Monitor MQTT traffic
   ```bash
   mosquitto_sub -t "#" -v
   ```
3. Verify device subscriptions in serial monitor

### ❌ "Connection refused: Bad user name or password"

**Problem:** MQTT authentication mismatch

**Solution:**
Update `.env` with correct credentials

```env
MQTT_USERNAME=your_username
MQTT_PASSWORD=your_password
```

Or disable MQTT auth:

```env
MQTT_USERNAME=
MQTT_PASSWORD=
```

---

## ESP32 Device Issues

### ❌ ESP32 not connecting to WiFi

**Problem:** Incorrect credentials or signal

**Solution:**

1. Verify WiFi credentials in code

   ```cpp
   const char* WIFI_SSID = "YOUR_WIFI_SSID";
   const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
   ```

2. Check WiFi is 2.4GHz (ESP32 doesn't support 5GHz)

3. Move device closer to router

4. Check serial monitor for error messages

### ❌ ESP32 connects to WiFi but not MQTT

**Problem:** Wrong broker IP or network issue

**Solution:**

1. Verify broker IP in code

   ```cpp
   const char* MQTT_BROKER = "192.168.1.100";
   ```

2. Ping broker from another device

   ```bash
   ping 192.168.1.100
   ```

3. Check firewall allows port 1883

4. Monitor serial output for MQTT errors

### ❌ Display shows garbled text

**Problem:** Incorrect wiring or configuration

**Solution:**

1. Check MAX7219 connections

   ```
   MAX7219  →  ESP32
   VCC      →  5V
   GND      →  GND
   DIN      →  GPIO 23
   CS       →  GPIO 5
   CLK      →  GPIO 18
   ```

2. Verify hardware type in code

   ```cpp
   #define HARDWARE_TYPE MD_MAX72XX::FC16_HW
   ```

3. Test with simple display code

### ❌ Device shows as offline in dashboard

**Problem:** Not publishing status or wrong topic

**Solution:**

1. Check status publishing in ESP32 code
2. Verify status topic format
   ```cpp
   sprintf(TOPIC_STATUS, "school/classroom/%s/status", DEVICE_ID);
   ```
3. Monitor MQTT for status messages
   ```bash
   mosquitto_sub -t "school/classroom/+/status" -v
   ```

---

## Dashboard Issues

### ❌ Cannot login

**Problem:** Wrong credentials

**Solution:**

1. Check `.env` file

   ```env
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=admin123
   ```

2. Clear browser cache and cookies

3. Check browser console for errors (F12)

### ❌ Dashboard not loading

**Problem:** Server not running or network issue

**Solution:**

1. Check server is running

   ```bash
   pm2 status
   # or check if process exists
   ```

2. Verify URL is correct

   ```
   http://localhost:3000
   ```

3. Check browser console for errors

### ❌ Device cards show "Offline" but devices are working

**Problem:** Status not being received

**Solution:**

1. Check MQTT subscription in server logs
2. Verify devices are publishing status
3. Check status topic format matches
4. Restart server

### ❌ "Send to All" not working

**Problem:** MQTT publish error

**Solution:**

1. Check server MQTT connection
2. Verify devices subscribed to "all" topic
3. Check browser console for errors

---

## Network Issues

### ❌ Cannot access dashboard from other devices

**Problem:** Firewall or network configuration

**Solution:**

1. Find server IP

   ```bash
   # Windows
   ipconfig

   # Linux
   hostname -I
   ```

2. Allow port 3000 in firewall

   ```bash
   # Linux
   sudo ufw allow 3000/tcp
   ```

3. Access using IP
   ```
   http://192.168.1.100:3000
   ```

### ❌ Intermittent disconnections

**Problem:** Network stability

**Solution:**

1. Use static IP for server
2. Increase MQTT keepalive
3. Check network quality
4. Add WiFi extender if needed

---

## Performance Issues

### ❌ Dashboard slow to load

**Problem:** Too many status updates or large history

**Solution:**

1. Reduce update frequency in `script.js`

   ```javascript
   updateInterval = setInterval(() => {
     updateStatus();
   }, 10000); // 10 seconds instead of 5
   ```

2. Clear command history
   - Restart server

### ❌ High CPU usage

**Problem:** MQTT reconnection loop

**Solution:**

1. Check MQTT broker is accessible
2. Increase reconnect period in `config.js`
3. Review server logs for errors

---

## Diagnostic Commands

### Check Server Status

```bash
# PM2
pm2 status
pm2 logs classroom-display

# Systemd
sudo systemctl status classroom-display
sudo journalctl -u classroom-display -f
```

### Test MQTT Broker

```bash
# Subscribe to all topics
mosquitto_sub -t "#" -v

# Publish test message
mosquitto_pub -t "school/classroom/class01/display" \
  -m '{"text":"Test","brightness":8,"duration":0}' \
  -r
```

### Check Network Connectivity

```bash
# Ping MQTT broker
ping <broker-ip>

# Check if port is listening
netstat -an | grep 1883

# Check firewall
sudo ufw status
```

### ESP32 Serial Monitor

```
115200 baud
Should show:
- WiFi connection status
- IP address
- MQTT connection status
- Subscribed topics
- Received messages
```

---

## Getting Help

### Before Asking for Help

Collect this information:

1. **Server Logs**

   ```bash
   pm2 logs classroom-display --lines 100
   ```

2. **MQTT Traffic**

   ```bash
   mosquitto_sub -t "#" -v > mqtt_log.txt
   ```

3. **ESP32 Serial Output**

   - Copy from serial monitor

4. **Browser Console**

   - F12 → Console tab → Copy errors

5. **Configuration**
   - `.env` contents (hide passwords!)
   - Device ID
   - Network setup

### Common Error Codes

| Error        | Meaning                                |
| ------------ | -------------------------------------- |
| ECONNREFUSED | Connection refused (MQTT broker down)  |
| ENOTFOUND    | Hostname not found (wrong MQTT broker) |
| ETIMEDOUT    | Connection timeout (network issue)     |
| 401          | Authentication failed                  |
| 404          | Route not found                        |
| 500          | Server error                           |

### MQTT Return Codes

| Code | Meaning                       |
| ---- | ----------------------------- |
| 0    | Connection successful         |
| 1    | Unacceptable protocol version |
| 2    | Identifier rejected           |
| 3    | Server unavailable            |
| 4    | Bad username or password      |
| 5    | Not authorized                |

---

## Prevention Tips

### Regular Maintenance

✅ Keep Node.js updated
✅ Update npm packages monthly
✅ Monitor disk space
✅ Review logs weekly
✅ Test backups monthly
✅ Keep documentation updated

### Best Practices

✅ Use static IPs for server and broker
✅ Set up monitoring/alerts
✅ Keep spare ESP32 devices
✅ Document all configuration changes
✅ Test before deploying updates
✅ Maintain changelog

---

## Still Having Issues?

1. ✅ Check this troubleshooting guide
2. ✅ Review README.md documentation
3. ✅ Check server and MQTT logs
4. ✅ Test with MQTT client tools
5. ✅ Verify ESP32 serial output
6. ✅ Search for error message online
7. ✅ Create detailed issue report

---

**Remember:** Most issues are configuration-related. Double-check all settings before diving deep into troubleshooting!

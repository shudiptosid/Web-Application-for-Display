# 🔧 Fix Mosquitto Network Configuration

## Problem

Your ESP32 gets **RC=-2 (Connection Failed)** because Mosquitto is only listening on localhost (127.0.0.1), not on your network interface (192.168.1.7).

## Solution

Configure Mosquitto to listen on all network interfaces so ESP32 devices can connect.

---

## 📋 Step-by-Step Instructions

### **Step 1: Open PowerShell as Administrator**

1. Press `Windows Key`
2. Type `PowerShell`
3. Right-click on **Windows PowerShell**
4. Select **"Run as administrator"**
5. Click **Yes** on the User Account Control prompt

---

### **Step 2: Stop Mosquitto Service**

Run this command in the administrator PowerShell:

```powershell
net stop mosquitto
```

**Expected output:**

```
The mosquitto service is stopping.
The mosquitto service was stopped successfully.
```

---

### **Step 3: Backup Original Configuration**

```powershell
Copy-Item "C:\Program Files\mosquitto\mosquitto.conf" "C:\Program Files\mosquitto\mosquitto.conf.backup"
```

---

### **Step 4: Replace Configuration File**

**Option A: Use the pre-made config file (Recommended)**

```powershell
Copy-Item "C:\Users\shudi\Desktop\Web Application for Display\mosquitto_config.conf" "C:\Program Files\mosquitto\mosquitto.conf"
```

**Option B: Edit manually**

```powershell
notepad "C:\Program Files\mosquitto\mosquitto.conf"
```

Add these lines at the top of the file:

```
listener 1883 0.0.0.0
allow_anonymous true
```

Save and close Notepad.

---

### **Step 5: Start Mosquitto Service**

```powershell
net start mosquitto
```

**Expected output:**

```
The mosquitto service is starting.
The mosquitto service was started successfully.
```

---

### **Step 6: Verify Configuration**

Check that Mosquitto is now listening on all interfaces:

```powershell
netstat -an | Select-String "1883"
```

**Expected output:**

```
TCP    0.0.0.0:1883           0.0.0.0:0              LISTENING
```

✅ Look for `0.0.0.0:1883` (NOT `127.0.0.1:1883`)

---

## 🧪 Test ESP32 Connection

### **Step 1: Reset ESP32**

Press the **RESET** button on your ESP32 or power cycle it.

### **Step 2: Monitor Serial Output**

Open Arduino IDE → Tools → Serial Monitor (115200 baud)

**Expected output:**

```
========================================
  ESP32 Classroom Display - class01
========================================

📡 Connecting to WiFi...
✓ WiFi Connected!
📍 IP Address: 192.168.1.xxx

🔌 Connecting to MQTT...
✓ MQTT Connected!
📢 Subscribed to: classroom/class01/command
📢 Subscribed to: classroom/broadcast

✅ System Ready!
========================================
```

### **Step 3: Test from Dashboard**

1. Open browser: `http://192.168.1.7:3000`
2. Login (username: `admin`, password: `admin123`)
3. Type a message for **Class 01**
4. Click **Update Display**
5. **Check the LED matrix** - it should display your message!

---

## 🛠️ Troubleshooting

### ESP32 still shows RC=-2

**Check WiFi credentials in ESP32 code:**

```cpp
const char* ssid = "YOUR_WIFI_NAME";          // Must match exactly
const char* password = "YOUR_WIFI_PASSWORD";  // Must match exactly
```

**Check MQTT server IP in ESP32 code:**

```cpp
const char* mqtt_server = "192.168.1.7";  // Should be your PC's IP
```

### Can't stop Mosquitto service

Make sure you're running PowerShell **as Administrator** (see Step 1).

### Mosquitto won't start after config change

Check the log file:

```powershell
Get-Content "C:\Program Files\mosquitto\mosquitto.log" -Tail 20
```

### PC IP address changed

1. Find new IP: `ipconfig | Select-String "IPv4"`
2. Update ESP32 code with new IP
3. Re-upload to ESP32

---

## 📊 Configuration Summary

| Setting         | Value          | Purpose                                       |
| --------------- | -------------- | --------------------------------------------- |
| Listener        | `1883 0.0.0.0` | Accept connections from any network interface |
| Anonymous       | `true`         | No username/password required                 |
| Persistence     | `true`         | Save messages to disk                         |
| Max Connections | `50`           | Support up to 50 ESP32 devices                |
| Log Level       | `information`  | Detailed logging for debugging                |

---

## 🔍 Quick Diagnostic Commands

**Check Mosquitto status:**

```powershell
Get-Service mosquitto
```

**Check port binding:**

```powershell
netstat -an | Select-String "1883"
```

**View recent logs:**

```powershell
Get-Content "C:\Program Files\mosquitto\mosquitto.log" -Tail 50
```

**Test MQTT from PC:**

```powershell
# Install test client (run once)
npm install -g mqtt

# Subscribe to test topic
mqtt sub -h 192.168.1.7 -t test/topic

# In another PowerShell window, publish test message
mqtt pub -h 192.168.1.7 -t test/topic -m "Hello MQTT!"
```

---

## ✅ Success Checklist

- [ ] PowerShell opened as Administrator
- [ ] Mosquitto service stopped successfully
- [ ] Configuration file backed up
- [ ] New configuration applied
- [ ] Mosquitto service started successfully
- [ ] `netstat` shows `0.0.0.0:1883 LISTENING`
- [ ] ESP32 serial shows "✓ MQTT Connected!"
- [ ] Dashboard shows green status for device
- [ ] LED matrix displays message from dashboard

---

## 🔒 Security Note

This configuration allows **anonymous connections** for simplicity. For production use in a school environment, consider:

1. **Enable authentication:**

   ```
   allow_anonymous false
   password_file C:/Program Files/mosquitto/passwd
   ```

2. **Create password file:**

   ```powershell
   mosquitto_passwd -c "C:\Program Files\mosquitto\passwd" classroom_admin
   ```

3. **Update ESP32 code** to include username/password:

   ```cpp
   client.connect(clientId, "classroom_admin", "your_password")
   ```

4. **Firewall rules** to restrict MQTT access to local network only

---

## 📞 Need Help?

If you're still having issues after following these steps, check:

1. **Windows Firewall** - Make sure port 1883 is allowed
2. **Antivirus** - Some antivirus software blocks MQTT connections
3. **Network configuration** - ESP32 and PC must be on same WiFi network
4. **Router settings** - Some routers have AP isolation enabled

---

**Last Updated:** After identifying Mosquitto localhost binding issue  
**Status:** Ready to apply fix

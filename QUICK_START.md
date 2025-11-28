# ⚡ Quick Start Guide

## Current Status

❌ Mosquitto service is STOPPED
❌ Node.js server cannot connect to MQTT

## Fix in 3 Steps:

### Step 1: Start Mosquitto Service

**Choose ONE method:**

**🎯 Method A: Windows Services (Easiest)**

1. Press `Windows + R`
2. Type: `services.msc` → Press Enter
3. Find "Mosquitto Broker"
4. Right-click → Start
5. Click "Yes" for admin permission

**🎯 Method B: Batch File**

1. Right-click `start_mosquitto.bat`
2. Select "Run as administrator"

**🎯 Method C: Admin PowerShell**

1. Right-click PowerShell → "Run as administrator"
2. Run: `net start mosquitto`

---

### Step 2: Verify Mosquitto is Running

```powershell
Get-Service mosquitto
```

Should show:

```
Status   Name               DisplayName
------   ----               -----------
Running  mosquitto          Mosquitto Broker
```

---

### Step 3: Restart Node.js Server

In your current PowerShell (where npm start is running):

1. Press `Ctrl + C` to stop the server
2. Run: `npm start`

You should see:

```
✅ Connected to MQTT broker
🚀 Server running on http://localhost:3000
```

---

## ✅ Success Checklist

- [ ] Mosquitto service shows "Running"
- [ ] Node.js server shows "✅ Connected to MQTT broker"
- [ ] No more "❌ MQTT Connection Error" messages
- [ ] Can access dashboard at http://localhost:3000

---

## 🔍 Still Having Issues?

**Check which port Mosquitto is listening on:**

```powershell
netstat -an | Select-String "1883"
```

Should show:

```
TCP    0.0.0.0:1883           0.0.0.0:0              LISTENING
```

If it shows `127.0.0.1:1883` instead, you need to run:

- `configure_and_start_mosquitto.bat` (as administrator)

---

**Last Updated:** November 26, 2025  
**Current Issue:** Mosquitto not running - start the service!

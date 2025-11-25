# Quick Start Guide

Get your ESP32 Classroom Display Controller up and running in 5 minutes!

## ⚡ Prerequisites

- Node.js installed
- MQTT broker running (Mosquitto)
- ESP32 devices configured

## 🚀 5-Minute Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure MQTT Broker

Edit `.env` file:

```env
MQTT_BROKER=mqtt://localhost:1883
```

Change `localhost` to your MQTT broker IP if running on different machine.

### 3. Start the Server

```bash
npm start
```

### 4. Access Dashboard

Open browser: **http://localhost:3000**

**Login:**

- Username: `admin`
- Password: `admin123`

### 5. Test the System

1. Send a test message to CLASS01
2. Monitor the device card for status changes
3. Check command history

## 🎯 Common Use Cases

### Send Message to Single Classroom

1. Find the classroom card (e.g., CLASS05)
2. Type your message
3. Adjust brightness (0-15)
4. Click "Update Display"

### Broadcast to All Classrooms

1. Use the purple "Send to All" section
2. Type your message
3. Set brightness
4. Click "Send to All Devices"
5. Confirm

### Check Device Status

- **Green dot** = Online and connected
- **Red dot** = Offline or not responding
- Status updates every 5 seconds

## 📱 Access from Mobile

1. Find your server IP: `ipconfig` (Windows) or `hostname -I` (Linux)
2. Open on mobile: `http://<server-ip>:3000`

## 🔧 Troubleshooting

### "Cannot connect to MQTT broker"

```bash
# Check if Mosquitto is running
mosquitto -v

# Or on Linux
sudo systemctl status mosquitto
```

### "Port 3000 already in use"

Change port in `.env`:

```env
PORT=3001
```

### Devices Not Showing Online

1. Check ESP32 serial monitor
2. Verify MQTT topics match
3. Ensure WiFi connection on devices

## 📚 Next Steps

- Read full [README.md](README.md) for detailed documentation
- Check [ESP32_SETUP.md](ESP32_SETUP.md) for device configuration
- See [INSTALLATION.md](INSTALLATION.md) for production deployment

## 💡 Tips

- Brightness range: 0 (dimmest) to 15 (brightest)
- Messages scroll automatically on the display
- Last 20 commands are saved in history
- All messages use MQTT retained messages for reliability

## 🆘 Need Help?

1. Check the console for errors
2. Review MQTT broker logs
3. Monitor ESP32 serial output
4. Verify network connectivity

---

**You're all set! Start controlling your classroom displays! 🎓**

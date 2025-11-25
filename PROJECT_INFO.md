# 📁 PROJECT STRUCTURE

```
Web Application for Display/
│
├── 📄 Backend Files
│   ├── server.js              # Main Express server
│   ├── mqttClient.js           # MQTT client handler
│   ├── auth.js                 # Authentication middleware
│   └── config.js               # Configuration management
│
├── 🎨 Frontend Files (public/)
│   ├── index.html              # Main dashboard UI
│   ├── style.css               # Responsive styles
│   └── script.js               # Client-side logic
│
├── 📋 Configuration
│   ├── package.json            # Dependencies
│   ├── .env                    # Environment variables
│   ├── .env.example            # Example configuration
│   └── .gitignore              # Git ignore rules
│
└── 📚 Documentation
    ├── README.md               # Main documentation
    ├── QUICKSTART.md           # Quick start guide
    ├── INSTALLATION.md         # Installation instructions
    ├── ESP32_SETUP.md          # ESP32 configuration
    └── PROJECT_INFO.md         # This file

```

---

# 🎯 KEY FEATURES

## Backend (Node.js + Express)

✅ Express.js REST API server
✅ MQTT client with auto-reconnect
✅ Session-based authentication
✅ Device status tracking
✅ Command history (last 20)
✅ Retained MQTT messages
✅ Error handling & logging
✅ CORS enabled

## Frontend (HTML/CSS/JavaScript)

✅ Responsive dashboard design
✅ 10 individual device cards
✅ Real-time status indicators
✅ Brightness sliders (0-15)
✅ Broadcast to all devices
✅ Command history viewer
✅ Toast notifications
✅ Auto-refresh every 5 seconds
✅ Mobile-friendly layout

## MQTT Integration

✅ Individual device control
✅ Broadcast messages
✅ Status monitoring
✅ Retained messages
✅ QoS 1 delivery
✅ JSON payload format

---

# 📡 MQTT TOPICS

## Publishing (Server → Devices)

- `school/classroom/{device_id}/display` - Individual device
- `school/classroom/all/display` - All devices

## Subscribing (Devices → Server)

- `school/classroom/+/status` - Device status updates

## Message Format

```json
{
  "text": "YOUR_MESSAGE",
  "brightness": 8,
  "duration": 0
}
```

---

# 🔌 API ENDPOINTS

## Authentication

| Method | Endpoint         | Description       |
| ------ | ---------------- | ----------------- |
| POST   | /api/auth/login  | User login        |
| POST   | /api/auth/logout | User logout       |
| GET    | /api/auth/check  | Check auth status |

## Display Control

| Method | Endpoint                | Description          |
| ------ | ----------------------- | -------------------- |
| POST   | /api/display/:device_id | Update single device |
| POST   | /api/display/all        | Update all devices   |

## Status & Data

| Method | Endpoint     | Description           |
| ------ | ------------ | --------------------- |
| GET    | /api/status  | Get all device status |
| GET    | /api/history | Get command history   |
| GET    | /api/devices | Get device list       |

---

# 🎮 DEVICE IDS

The system manages **10 classroom devices**:

1. class01
2. class02
3. class03
4. class04
5. class05
6. class06
7. class07
8. class08
9. class09
10. class10

---

# 💾 TECHNOLOGIES USED

## Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MQTT.js** - MQTT client library
- **express-session** - Session management
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variables

## Frontend

- **HTML5** - Structure
- **CSS3** - Styling (custom, no framework)
- **Vanilla JavaScript** - Client-side logic
- **Fetch API** - AJAX requests

## Infrastructure

- **Mosquitto** - MQTT broker
- **ESP32** - IoT devices
- **MAX7219** - LED matrix display

---

# 🔐 SECURITY FEATURES

✅ Session-based authentication
✅ Password-protected access
✅ API route protection
✅ Input validation
✅ XSS prevention (HTML escaping)
✅ Configurable credentials
✅ Session timeout

---

# 📊 FILE SIZES

| File          | Lines | Purpose           |
| ------------- | ----- | ----------------- |
| server.js     | ~200  | Main server logic |
| mqttClient.js | ~170  | MQTT operations   |
| auth.js       | ~60   | Authentication    |
| config.js     | ~35   | Configuration     |
| index.html    | ~80   | UI structure      |
| style.css     | ~450  | Styling           |
| script.js     | ~350  | Client logic      |

**Total:** ~1,345 lines of code

---

# 🚀 DEPLOYMENT OPTIONS

## Development

```bash
npm run dev
```

## Production - PM2

```bash
pm2 start server.js --name classroom-display
```

## Production - Systemd Service

```bash
sudo systemctl start classroom-display
```

## Docker (Optional)

Create `Dockerfile` if needed for containerized deployment.

---

# 🔄 WORKFLOW

```
User Login
    ↓
Dashboard Loads
    ↓
Fetch Device Status (every 5s)
    ↓
User Inputs Message
    ↓
POST to /api/display/:device_id
    ↓
Server Publishes MQTT Message
    ↓
ESP32 Receives & Updates Display
    ↓
ESP32 Publishes Status
    ↓
Server Updates Status
    ↓
Dashboard Shows Green Indicator
```

---

# 📈 SCALABILITY

The current design supports:

- ✅ **10 devices** (easily expandable)
- ✅ **Unlimited users** (session-based)
- ✅ **20 command history** (configurable)
- ✅ **Auto-reconnect** (MQTT & WiFi)

To add more devices:

1. Update `config.js` → devices array
2. Configure new ESP32 with unique ID
3. No code changes needed

---

# 🧪 TESTING CHECKLIST

## Server Testing

- [ ] `npm install` completes successfully
- [ ] `npm start` runs without errors
- [ ] Server accessible at http://localhost:3000
- [ ] MQTT broker connection confirmed

## Authentication Testing

- [ ] Login with correct credentials works
- [ ] Login with wrong credentials fails
- [ ] Logout works properly
- [ ] Protected routes require auth

## Device Control Testing

- [ ] Individual device update works
- [ ] Broadcast to all devices works
- [ ] Brightness slider functional
- [ ] Messages appear in history

## Status Testing

- [ ] Online status shows green
- [ ] Offline status shows red
- [ ] Status updates every 5 seconds
- [ ] Device list loads correctly

---

# 🐛 COMMON ISSUES & SOLUTIONS

| Issue                 | Solution                  |
| --------------------- | ------------------------- |
| MQTT connection fails | Check broker IP and port  |
| Port 3000 in use      | Change PORT in .env       |
| Devices offline       | Verify ESP32 WiFi & MQTT  |
| Cannot login          | Check credentials in .env |
| Status not updating   | Check MQTT subscriptions  |

---

# 📝 CUSTOMIZATION OPTIONS

## Change Number of Devices

Edit `config.js`:

```javascript
devices: ['class01', 'class02', ..., 'class20']
```

## Change Status Update Interval

Edit `script.js`:

```javascript
updateInterval = setInterval(() => {
  updateStatus();
}, 3000); // 3 seconds
```

## Change Command History Size

Edit `mqttClient.js`:

```javascript
this.maxHistorySize = 50; // Store 50 commands
```

## Add Custom Themes

Edit `style.css` → `:root` variables

---

# 🎓 LEARNING RESOURCES

This project demonstrates:

- REST API design
- MQTT protocol usage
- Session authentication
- Real-time status updates
- Responsive web design
- IoT device communication
- Full-stack JavaScript development

---

# 📞 SUPPORT

For issues or questions:

1. Check documentation files
2. Review console/logs
3. Test with MQTT client tools
4. Verify network connectivity
5. Check ESP32 serial monitor

---

# 🎉 PROJECT COMPLETION CHECKLIST

✅ Backend server implemented
✅ MQTT client integrated
✅ Authentication system
✅ REST API endpoints
✅ Frontend dashboard
✅ Device control UI
✅ Status monitoring
✅ Command history
✅ Responsive design
✅ Documentation complete
✅ Installation guide
✅ ESP32 setup guide
✅ Quick start guide
✅ Error handling
✅ Security implemented

**PROJECT STATUS: ✅ COMPLETE AND READY TO DEPLOY**

---

**Built with ❤️ for ESP32 Classroom Display Management**

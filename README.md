# ESP32 Classroom Display Controller

A full-stack JavaScript web application for remotely controlling ESP32 classroom display boards with MAX7219 LED dot-matrix displays.

## 🎯 Features

- **Individual Device Control**: Update each classroom display individually
- **Broadcast Messages**: Send messages to all devices simultaneously
- **Real-time Status**: Monitor online/offline status of all devices
- **Brightness Control**: Adjust display brightness (0-15) per device
- **Command History**: View last 20 commands sent
- **Secure Authentication**: Username/password protected dashboard
- **MQTT Integration**: Uses retained messages for reliability
- **Responsive Design**: Works on desktop and mobile devices

## 📋 System Requirements

- **Node.js**: v14 or higher
- **MQTT Broker**: Mosquitto or any MQTT broker
- **Devices**: 10 ESP32 devices with MAX7219 displays

## 🚀 Quick Start

### 1. Installation

```bash
# Navigate to project directory
cd "Web Application for Display"

# Install dependencies
npm install
```

### 2. Configuration

Create a `.env` file in the project root:

```bash
# Copy example configuration
cp .env.example .env
```

Edit `.env` with your settings:

```env
# MQTT Broker Configuration
MQTT_BROKER=mqtt://localhost:1883
MQTT_USERNAME=
MQTT_PASSWORD=

# Web Server Configuration
PORT=3000
SESSION_SECRET=your-secret-key-change-this

# Authentication
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 3. Run the Application

```bash
# Start the server
npm start

# For development with auto-restart
npm run dev
```

The application will be available at: **http://localhost:3000**

## 🔧 MQTT Configuration

### Device Topics

Each device subscribes to:

- **Individual**: `school/classroom/<device_id>/display`
- **Broadcast**: `school/classroom/all/display`

Each device publishes status to:

- **Status**: `school/classroom/<device_id>/status`

### Message Format

**Display Update:**

```json
{
  "text": "YOUR_MESSAGE",
  "brightness": 8,
  "duration": 0
}
```

**Status Message (from device):**

```json
{
  "online": true,
  "lastMessage": "Hello World",
  "uptime": 12345
}
```

## 📁 Project Structure

```
Web Application for Display/
├── public/                 # Frontend files
│   ├── index.html         # Main dashboard
│   ├── style.css          # Styles
│   └── script.js          # Client-side JavaScript
├── config.js              # Configuration
├── server.js              # Express server
├── mqttClient.js          # MQTT client handler
├── auth.js                # Authentication middleware
├── package.json           # Dependencies
├── .env                   # Environment variables (create this)
├── .env.example           # Example environment file
└── README.md              # This file
```

## 🎮 Usage

### Accessing the Dashboard

1. Open browser to `http://localhost:3000`
2. Login with credentials:
   - **Username**: admin
   - **Password**: admin123

### Updating Individual Devices

1. Find the classroom card (e.g., CLASS01)
2. Enter message in text box
3. Adjust brightness slider (0-15)
4. Click "Update Display"

### Broadcasting to All Devices

1. Use "Send to All Devices" section at top
2. Enter message
3. Set brightness
4. Click "Send to All Devices"
5. Confirm the action

### Monitoring Status

- **Green indicator**: Device is online
- **Red indicator**: Device is offline
- Status updates every 5 seconds automatically

## 🔌 ESP32 Device Setup

Your ESP32 devices should:

1. **Subscribe to topics:**

   - `school/classroom/<device_id>/display`
   - `school/classroom/all/display`

2. **Publish status to:**

   - `school/classroom/<device_id>/status`

3. **Handle JSON payload:**

```cpp
// Example payload structure
{
  "text": "Hello World",
  "brightness": 8,
  "duration": 0
}
```

## 🐧 Deployment on Raspberry Pi

### Install Node.js

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

### Install MQTT Broker (Mosquitto)

```bash
sudo apt-get update
sudo apt-get install -y mosquitto mosquitto-clients
sudo systemctl enable mosquitto
sudo systemctl start mosquitto
```

### Deploy Application

```bash
# Clone or copy your project
cd /home/pi/
git clone <your-repo> classroom-display

# Install dependencies
cd classroom-display
npm install

# Configure environment
cp .env.example .env
nano .env  # Edit configuration

# Run with PM2 (process manager)
sudo npm install -g pm2
pm2 start server.js --name classroom-display
pm2 save
pm2 startup
```

### Access from Network

```bash
# Find your Pi's IP address
hostname -I

# Access from any device on network
http://<raspberry-pi-ip>:3000
```

## 🔐 Security Recommendations

For production deployment:

1. **Change default credentials** in `.env`
2. **Use strong SESSION_SECRET**
3. **Enable HTTPS** with SSL certificates
4. **Use MQTT authentication** (username/password)
5. **Configure firewall** to restrict access
6. **Enable MQTT SSL/TLS** for encrypted communication

## 🛠️ API Endpoints

### Authentication

- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/check` - Check auth status

### Display Control

- `POST /api/display/:device_id` - Update individual device
- `POST /api/display/all` - Update all devices

### Status & History

- `GET /api/status` - Get device status
- `GET /api/history` - Get command history
- `GET /api/devices` - Get device list

## 📊 Device IDs

The system manages 10 devices:

- class01
- class02
- class03
- class04
- class05
- class06
- class07
- class08
- class09
- class10

## 🐛 Troubleshooting

### MQTT Connection Failed

- Check MQTT broker is running: `sudo systemctl status mosquitto`
- Verify MQTT_BROKER URL in `.env`
- Test MQTT manually: `mosquitto_sub -t "school/classroom/#" -v`

### Devices Not Showing Online

- Check device MQTT connection
- Verify status topic: `school/classroom/<device_id>/status`
- Ensure devices publish status regularly

### Cannot Login

- Check ADMIN_USERNAME and ADMIN_PASSWORD in `.env`
- Clear browser cookies/cache
- Check server logs for errors

### Port Already in Use

- Change PORT in `.env`
- Or stop the process using port 3000: `lsof -ti:3000 | xargs kill`

## 📝 Development

### Start Development Server

```bash
npm run dev
```

### View Logs

```bash
# If using PM2
pm2 logs classroom-display
```

### Test MQTT Messages

```bash
# Subscribe to all topics
mosquitto_sub -t "school/classroom/#" -v

# Publish test message
mosquitto_pub -t "school/classroom/class01/display" \
  -m '{"text":"Test","brightness":8,"duration":0}' \
  -r
```

## 📄 License

ISC License

## 👤 Author

Your Name

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

---

**Built with ❤️ for classroom automation**

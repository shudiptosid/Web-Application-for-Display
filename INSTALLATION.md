# Installation Guide

## Prerequisites

- Node.js v14 or higher
- MQTT Broker (Mosquitto recommended)
- ESP32 devices with MAX7219 displays

## Step-by-Step Installation

### 1. Install Node.js

#### Windows

1. Download from https://nodejs.org/
2. Run installer
3. Verify: `node --version`

#### Linux/Raspberry Pi

```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
node --version
```

### 2. Install MQTT Broker

#### Windows

1. Download Mosquitto from https://mosquitto.org/download/
2. Install and run as service
3. Default port: 1883

#### Linux/Raspberry Pi

```bash
sudo apt-get update
sudo apt-get install -y mosquitto mosquitto-clients
sudo systemctl enable mosquitto
sudo systemctl start mosquitto
sudo systemctl status mosquitto
```

### 3. Install Application

```bash
# Navigate to project directory
cd "Web Application for Display"

# Install dependencies
npm install
```

### 4. Configure Application

```bash
# Create .env file
cp .env.example .env
```

Edit `.env`:

```env
MQTT_BROKER=mqtt://localhost:1883
PORT=3000
SESSION_SECRET=change-this-secret-key
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

### 5. Start Application

```bash
# Development mode
npm run dev

# Production mode
npm start
```

### 6. Access Dashboard

Open browser: http://localhost:3000

Login:

- Username: admin
- Password: admin123

## Production Deployment

### Using PM2 (Recommended)

```bash
# Install PM2
sudo npm install -g pm2

# Start application
pm2 start server.js --name classroom-display

# Save configuration
pm2 save

# Auto-start on boot
pm2 startup
```

### Running as Service (Linux)

Create `/etc/systemd/system/classroom-display.service`:

```ini
[Unit]
Description=ESP32 Classroom Display Controller
After=network.target mosquitto.service

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/classroom-display
ExecStart=/usr/bin/node server.js
Restart=always
Environment=NODE_ENV=production

[Install]
WantedBy=multi-user.target
```

Enable service:

```bash
sudo systemctl enable classroom-display
sudo systemctl start classroom-display
sudo systemctl status classroom-display
```

## Network Access

### Find IP Address

```bash
# Windows
ipconfig

# Linux/Raspberry Pi
hostname -I
```

### Access from Other Devices

```
http://<your-ip-address>:3000
```

### Configure Firewall (Optional)

```bash
# Allow port 3000
sudo ufw allow 3000/tcp

# Allow MQTT
sudo ufw allow 1883/tcp
```

## Verification

### Test MQTT Connection

```bash
# Subscribe to topics
mosquitto_sub -t "school/classroom/#" -v

# Publish test message
mosquitto_pub -t "school/classroom/class01/display" \
  -m '{"text":"Test","brightness":8,"duration":0}' \
  -r
```

### Check Application Logs

```bash
# Direct run
# Logs appear in terminal

# PM2
pm2 logs classroom-display

# Systemd
sudo journalctl -u classroom-display -f
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 3000
lsof -ti:3000

# Kill process
lsof -ti:3000 | xargs kill
```

### MQTT Connection Failed

```bash
# Check Mosquitto status
sudo systemctl status mosquitto

# Restart Mosquitto
sudo systemctl restart mosquitto

# Check MQTT logs
sudo tail -f /var/log/mosquitto/mosquitto.log
```

### Node Modules Issues

```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

1. Configure your ESP32 devices
2. Change default credentials
3. Test device connectivity
4. Set up SSL/TLS for production

# 🔌 Connecting All 10 ESP32 Devices

Complete guide to connect all your ESP32 classroom displays to the web application.

---

## 📋 **What You Need**

- ✅ **10 ESP32 boards** with MAX7219 LED displays
- ✅ **Same WiFi network** for all devices
- ✅ **Your PC running the server** (IP: 192.168.1.7)
- ✅ **Mosquitto MQTT broker** running on your PC
- ✅ **Arduino IDE** installed

---

## 🌐 **Network Configuration**

### Your Network Details:

```
PC IP Address:     192.168.1.7
MQTT Broker:       192.168.1.7:1883
Web Dashboard:     http://192.168.1.7:3000
WiFi Network:      [YOUR_WIFI_SSID]
WiFi Password:     [YOUR_WIFI_PASSWORD]
```

**Important:** All ESP32 devices and your PC must be on the **same WiFi network**.

---

## 🔧 **Hardware Setup**

### Wiring (Same for ALL devices):

```
MAX7219 Display  →  ESP32
─────────────────────────
VCC              →  5V
GND              →  GND
DIN (Data)       →  GPIO 23
CS (Chip Select) →  GPIO 5
CLK (Clock)      →  GPIO 18
```

**Connect all 10 devices with identical wiring.**

---

## 💻 **Software Setup**

### **Step 1: Install Arduino Libraries**

Open Arduino IDE → Tools → Manage Libraries, install:

1. **PubSubClient** (by Nick O'Leary)
2. **MD_Parola** (by majicDesigns)
3. **MD_MAX72XX** (by majicDesigns)
4. **ArduinoJson** (by Benoit Blanchon)

### **Step 2: ESP32 Code Template**

Use this code for **ALL devices** (only change DEVICE_ID for each):

```cpp
#include <WiFi.h>
#include <PubSubClient.h>
#include <MD_Parola.h>
#include <MD_MAX72xx.h>
#include <ArduinoJson.h>

// ===== CONFIGURATION - CHANGE FOR EACH DEVICE =====
const char* DEVICE_ID = "class01";  // class01, class02, ..., class10

// ===== NETWORK SETTINGS - SAME FOR ALL DEVICES =====
const char* WIFI_SSID = "YOUR_WIFI_NAME";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
const char* MQTT_BROKER = "192.168.1.7";  // Your PC's IP
const int MQTT_PORT = 1883;

// ===== HARDWARE SETTINGS - SAME FOR ALL =====
#define HARDWARE_TYPE MD_MAX72XX::FC16_HW
#define MAX_DEVICES 4
#define CS_PIN 5

// ===== TOPICS =====
char TOPIC_DISPLAY[50];
char TOPIC_DISPLAY_ALL[50];
char TOPIC_STATUS[50];

// ===== OBJECTS =====
WiFiClient espClient;
PubSubClient mqttClient(espClient);
MD_Parola display = MD_Parola(HARDWARE_TYPE, CS_PIN, MAX_DEVICES);

// ===== VARIABLES =====
unsigned long lastStatusUpdate = 0;
const unsigned long STATUS_INTERVAL = 10000;
String currentMessage = "";
int currentBrightness = 8;

void setup() {
  Serial.begin(115200);
  Serial.println("\n=== ESP32 Display Starting ===");
  Serial.print("Device ID: ");
  Serial.println(DEVICE_ID);

  // Initialize display
  display.begin();
  display.setIntensity(8);
  display.displayClear();
  display.displayText("Starting...", PA_CENTER, 100, 0, PA_SCROLL_LEFT, PA_SCROLL_LEFT);

  // Setup topics
  sprintf(TOPIC_DISPLAY, "school/classroom/%s/display", DEVICE_ID);
  sprintf(TOPIC_DISPLAY_ALL, "school/classroom/all/display");
  sprintf(TOPIC_STATUS, "school/classroom/%s/status", DEVICE_ID);

  // Connect to WiFi
  connectWiFi();

  // Setup MQTT
  mqttClient.setServer(MQTT_BROKER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
  mqttClient.setBufferSize(512);

  Serial.println("=== Setup Complete ===\n");
}

void loop() {
  if (!mqttClient.connected()) {
    reconnectMQTT();
  }
  mqttClient.loop();

  if (display.displayAnimate()) {
    display.displayReset();
  }

  if (millis() - lastStatusUpdate > STATUS_INTERVAL) {
    sendStatus();
    lastStatusUpdate = millis();
  }
}

void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi Connected!");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ WiFi Failed!");
  }
}

void reconnectMQTT() {
  while (!mqttClient.connected()) {
    Serial.print("Connecting to MQTT...");

    String clientId = "ESP32-";
    clientId += DEVICE_ID;

    if (mqttClient.connect(clientId.c_str())) {
      Serial.println("✅ Connected!");

      mqttClient.subscribe(TOPIC_DISPLAY, 1);
      mqttClient.subscribe(TOPIC_DISPLAY_ALL, 1);

      Serial.print("Subscribed to: ");
      Serial.println(TOPIC_DISPLAY);
      Serial.print("Subscribed to: ");
      Serial.println(TOPIC_DISPLAY_ALL);

      sendStatus();
    } else {
      Serial.print("❌ Failed (rc=");
      Serial.print(mqttClient.state());
      Serial.println(") Retry in 5s...");
      delay(5000);
    }
  }
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Message on: ");
  Serial.println(topic);

  char message[length + 1];
  memcpy(message, payload, length);
  message[length] = '\0';

  Serial.print("Payload: ");
  Serial.println(message);

  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, message);

  if (error) {
    Serial.print("JSON Error: ");
    Serial.println(error.c_str());
    return;
  }

  const char* text = doc["text"];
  int brightness = doc["brightness"] | 8;
  int duration = doc["duration"] | 0;

  updateDisplay(text, brightness);
}

void sendStatus() {
  StaticJsonDocument<256> doc;

  doc["online"] = true;
  doc["deviceId"] = DEVICE_ID;
  doc["lastMessage"] = currentMessage;
  doc["brightness"] = currentBrightness;
  doc["uptime"] = millis() / 1000;
  doc["rssi"] = WiFi.RSSI();
  doc["ip"] = WiFi.localIP().toString();

  char buffer[256];
  serializeJson(doc, buffer);

  mqttClient.publish(TOPIC_STATUS, buffer, true);
  Serial.println("📊 Status sent");
}

void updateDisplay(const char* text, int brightness) {
  currentMessage = String(text);
  currentBrightness = brightness;

  display.setIntensity(brightness);
  display.displayClear();
  display.displayText(text, PA_CENTER, 100, 0, PA_SCROLL_LEFT, PA_SCROLL_LEFT);

  Serial.print("✅ Display: ");
  Serial.print(text);
  Serial.print(" (brightness: ");
  Serial.print(brightness);
  Serial.println(")");
}
```

---

## 🔢 **Programming Each Device**

### **Device 1 (class01):**

```cpp
const char* DEVICE_ID = "class01";
```

### **Device 2 (class02):**

```cpp
const char* DEVICE_ID = "class02";
```

### **Device 3 (class03):**

```cpp
const char* DEVICE_ID = "class03";
```

**Continue for all 10 devices: class01, class02, class03, ..., class10**

---

## 📝 **Upload Process**

### For Each Device (Repeat 10 times):

1. **Open Arduino IDE**
2. **Paste the code** above
3. **Edit WiFi settings:**
   ```cpp
   const char* WIFI_SSID = "YourWiFiName";
   const char* WIFI_PASSWORD = "YourWiFiPassword";
   ```
4. **Edit MQTT broker IP:**
   ```cpp
   const char* MQTT_BROKER = "192.168.1.7";  // Your PC IP
   ```
5. **Change Device ID** for each device:
   - Device 1: `const char* DEVICE_ID = "class01";`
   - Device 2: `const char* DEVICE_ID = "class02";`
   - Device 3: `const char* DEVICE_ID = "class03";`
   - ... and so on
6. **Select Board:** Tools → Board → ESP32 Dev Module
7. **Select Port:** Tools → Port → COMx (varies for each device)
8. **Click Upload** ⬆️
9. **Open Serial Monitor** (115200 baud) to verify connection
10. **Label the device** physically with its ID (e.g., "CLASS01")

---

## ✅ **Verification Checklist**

### After Programming Each Device:

**Serial Monitor Should Show:**

```
=== ESP32 Display Starting ===
Device ID: class01
Connecting to WiFi.....
✅ WiFi Connected!
IP: 192.168.1.x
Connecting to MQTT...✅ Connected!
Subscribed to: school/classroom/class01/display
Subscribed to: school/classroom/all/display
📊 Status sent
=== Setup Complete ===
```

### On Your Dashboard (http://192.168.1.7:3000):

- [ ] Device card shows **green indicator** (online)
- [ ] Can send test message
- [ ] Display shows the message
- [ ] Command appears in history

---

## 🎮 **Testing All Devices**

### Test 1: Individual Control

1. Open dashboard: http://192.168.1.7:3000
2. Login (admin / admin123)
3. Find **CLASS01** card
4. Type "Hello Class 1"
5. Click "Update Display"
6. ✅ Display should show message

**Repeat for all 10 devices**

### Test 2: Broadcast

1. Go to "Send to All Devices" section
2. Type "Attention All Classes"
3. Click "Send to All Devices"
4. ✅ **All 10 displays** should show the message

### Test 3: MQTT Direct Test

```powershell
# Subscribe to all classroom topics
mosquitto_sub -h 192.168.1.7 -t "school/classroom/#" -v

# Send to specific device
mosquitto_pub -h 192.168.1.7 -t "school/classroom/class01/display" -m "{\"text\":\"Test\",\"brightness\":8,\"duration\":0}" -r

# Send to all devices
mosquitto_pub -h 192.168.1.7 -t "school/classroom/all/display" -m "{\"text\":\"Broadcast\",\"brightness\":10,\"duration\":0}" -r
```

---

## 🏷️ **Device ID Mapping**

| Device ID | Classroom | Physical Label |
| --------- | --------- | -------------- |
| class01   | Room 101  | CLASS01        |
| class02   | Room 102  | CLASS02        |
| class03   | Room 103  | CLASS03        |
| class04   | Room 104  | CLASS04        |
| class05   | Room 105  | CLASS05        |
| class06   | Room 106  | CLASS06        |
| class07   | Room 107  | CLASS07        |
| class08   | Room 108  | CLASS08        |
| class09   | Room 109  | CLASS09        |
| class10   | Room 110  | CLASS10        |

**Print labels and stick them on each ESP32 device!**

---

## 🔧 **Troubleshooting Multiple Devices**

### Problem: Device not connecting to WiFi

**Solution:**

- Check WiFi is 2.4GHz (not 5GHz)
- Verify SSID and password are correct
- Move device closer to router
- Check WiFi allows 10+ devices

### Problem: Some devices online, others offline

**Solution:**

- Check each device's serial monitor
- Verify unique DEVICE_ID for each
- Ensure MQTT broker IP is correct
- Restart MQTT broker if needed

### Problem: Messages sent to wrong device

**Solution:**

- Verify DEVICE_ID in code matches dashboard
- Check you uploaded correct code to each device
- Re-label devices if mixed up

### Problem: Dashboard shows all offline

**Solution:**

```powershell
# Restart MQTT broker
net stop mosquitto
net start mosquitto

# Restart server
npm start
```

---

## 📊 **Network Diagram**

```
                  [Your WiFi Router]
                         |
        _________________|_________________
        |        |       |       |        |
    [Your PC] [ESP32] [ESP32] [ESP32] ... [ESP32]
        |      class01 class02 class03    class10
        |
  [MQTT Broker]
  [Web Server]
  Port 1883, 3000
```

All devices connect to:

- **Same WiFi** → Router
- **Same MQTT** → Your PC (192.168.1.7:1883)
- **Same Dashboard** → http://192.168.1.7:3000

---

## 🚀 **Production Setup**

### For Permanent Installation:

1. **Assign Static IP to your PC**

   - Prevents IP changes
   - Update firewall rules

2. **Configure Mosquitto for Multiple Connections**

   - Edit: `C:\Program Files\mosquitto\mosquitto.conf`
   - Add: `max_connections 50`

3. **Run Server as Windows Service**

   - Use PM2 or NSSM
   - Auto-start on boot

4. **Add Authentication (Optional)**

   - Configure MQTT username/password
   - Update ESP32 code with credentials

5. **Physical Installation**
   - Mount ESP32 + Display in classrooms
   - Provide stable power supply
   - Label clearly with device ID

---

## 🎯 **Summary**

### What You've Built:

✅ **1 Central Server** running on your PC  
✅ **1 MQTT Broker** (Mosquitto)  
✅ **1 Web Dashboard** (accessible from anywhere on network)  
✅ **10 ESP32 Devices** (all connected)  
✅ **Individual Control** for each classroom  
✅ **Broadcast Capability** for all classrooms  
✅ **Real-time Status** monitoring

### From Dashboard You Can:

- Send different messages to each classroom
- Broadcast same message to all classrooms
- Adjust brightness per device
- Monitor which devices are online
- View command history

**All controlled from one web interface!** 🎉

---

## 📞 **Need Help?**

- Check device serial monitor (115200 baud)
- Verify all devices have unique IDs
- Test MQTT with `mosquitto_pub` and `mosquitto_sub`
- Check firewall allows port 1883 and 3000
- See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) for more help

---

**You're ready to deploy all 10 classroom displays! 🎓**

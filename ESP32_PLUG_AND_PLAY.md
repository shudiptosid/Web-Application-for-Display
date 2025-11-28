# 🚀 ESP32 Complete Setup Guide - Plug and Play

**Everything you need to get your ESP32 classroom display working in one file!**

---

## 📦 **Required Components**

- ✅ ESP32 Development Board
- ✅ MAX7219 LED Dot Matrix Display (4-in-1 module)
- ✅ Jumper Wires (5 wires)
- ✅ Micro USB Cable
- ✅ Power Supply (5V)

---

## 📚 **Arduino IDE Libraries**

### **Install These 4 Libraries:**

Open Arduino IDE → Tools → Manage Libraries → Search and install:

1. **PubSubClient** by Nick O'Leary (v2.8 or higher)
2. **MD_Parola** by majicDesigns (v3.7 or higher)
3. **MD_MAX72XX** by majicDesigns (v3.5 or higher)
4. **ArduinoJson** by Benoit Blanchon (v6.21 or higher)

---

## 🔌 **Pin Connections**

### **Wiring Diagram:**

```
┌─────────────────┐              ┌──────────────────┐
│   MAX7219       │              │      ESP32       │
│  LED Matrix     │              │   Dev Board      │
├─────────────────┤              ├──────────────────┤
│                 │              │                  │
│  VCC ●──────────┼──────────────┼─────● 5V         │
│  GND ●──────────┼──────────────┼─────● GND        │
│  DIN ●──────────┼──────────────┼─────● GPIO 23    │
│  CS  ●──────────┼──────────────┼─────● GPIO 5     │
│  CLK ●──────────┼──────────────┼─────● GPIO 18    │
│                 │              │                  │
└─────────────────┘              └──────────────────┘
```

### **Pin Mapping Table:**

| MAX7219 Pin | Wire Color (Suggested) | ESP32 Pin | Pin Number |
| ----------- | ---------------------- | --------- | ---------- |
| VCC         | Red                    | 5V        | 5V         |
| GND         | Black                  | GND       | GND        |
| DIN (Data)  | Yellow                 | GPIO 23   | D23        |
| CS (Load)   | Green                  | GPIO 5    | D5         |
| CLK (Clock) | Blue                   | GPIO 18   | D18        |

### **Visual Pin Location:**

```
ESP32 DevKit V1 (30 pins)

    ┌─────────────┐
    │   USB Port  │
    └─────────────┘
         ┌───┐
         │   │
    3.3V │ ● │ ● GND
     EN  │ ● │ ● GPIO 23  ← DIN (Connect here)
GPIO 36  │ ● │ ● GPIO 22
GPIO 39  │ ● │ ● GPIO 1
GPIO 34  │ ● │ ● GPIO 3
GPIO 35  │ ● │ ● GPIO 21
GPIO 32  │ ● │ ● GND      ← GND (Connect here)
GPIO 33  │ ● │ ● GPIO 19
GPIO 25  │ ● │ ● GPIO 18  ← CLK (Connect here)
GPIO 26  │ ● │ ● GPIO 5   ← CS (Connect here)
GPIO 27  │ ● │ ● GPIO 17
GPIO 14  │ ● │ ● GPIO 16
GPIO 12  │ ● │ ● GPIO 4
     GND │ ● │ ● GPIO 0
GPIO 13  │ ● │ ● GPIO 2
      D2 │ ● │ ● GPIO 15
      D3 │ ● │ ● D1
     CMD │ ● │ ● D0
      5V │ ● │              ← 5V (Connect here)
         │   │
         └───┘
```

---

## 💻 **Complete Arduino Code**

### **Copy this entire code and paste into Arduino IDE:**

```cpp
/*
 * ESP32 Classroom Display Controller
 * Complete Plug-and-Play Code
 *
 * Instructions:
 * 1. Install required libraries (see above)
 * 2. Change WiFi credentials below
 * 3. Change MQTT_BROKER to your PC's IP
 * 4. Change DEVICE_ID for each device (class01, class02, etc.)
 * 5. Upload to ESP32
 */

#include <WiFi.h>
#include <PubSubClient.h>
#include <MD_Parola.h>
#include <MD_MAX72xx.h>
#include <ArduinoJson.h>

// ==========================================
// CONFIGURATION - EDIT THESE VALUES
// ==========================================

// Device Configuration (CHANGE FOR EACH DEVICE)
const char* DEVICE_ID = "class01";  // Change to: class01, class02, class03, ..., class10

// WiFi Configuration (SAME FOR ALL DEVICES)
const char* WIFI_SSID = "YOUR_WIFI_NAME";        // Replace with your WiFi name
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD"; // Replace with your WiFi password

// MQTT Broker Configuration (SAME FOR ALL DEVICES)
const char* MQTT_BROKER = "192.168.1.7";  // Replace with your PC's IP address
const int MQTT_PORT = 1883;
const char* MQTT_USER = "";               // Leave empty if no authentication
const char* MQTT_PASSWORD = "";           // Leave empty if no authentication

// ==========================================
// HARDWARE CONFIGURATION (DO NOT CHANGE)
// ==========================================
#define HARDWARE_TYPE MD_MAX72XX::FC16_HW  // Hardware type for FC-16 modules
#define MAX_DEVICES 4                      // Number of 8x8 matrices (4 = 32x8 display)
#define CS_PIN 5                           // Chip Select pin

// ==========================================
// GLOBAL VARIABLES (DO NOT CHANGE)
// ==========================================
char TOPIC_DISPLAY[50];
char TOPIC_DISPLAY_ALL[50];
char TOPIC_STATUS[50];

WiFiClient espClient;
PubSubClient mqttClient(espClient);
MD_Parola display = MD_Parola(HARDWARE_TYPE, CS_PIN, MAX_DEVICES);

unsigned long lastStatusUpdate = 0;
const unsigned long STATUS_INTERVAL = 10000;  // Send status every 10 seconds
String currentMessage = "Ready";
int currentBrightness = 8;

// ==========================================
// SETUP FUNCTION
// ==========================================
void setup() {
  // Initialize Serial Monitor
  Serial.begin(115200);
  delay(1000);

  Serial.println("\n\n╔════════════════════════════════════════╗");
  Serial.println("║  ESP32 Classroom Display Controller   ║");
  Serial.println("╚════════════════════════════════════════╝\n");
  Serial.print("Device ID: ");
  Serial.println(DEVICE_ID);

  // Initialize LED Display
  Serial.println("Initializing display...");
  display.begin();
  display.setIntensity(8);
  display.displayClear();
  display.displayText("Starting...", PA_CENTER, 100, 0, PA_SCROLL_LEFT, PA_SCROLL_LEFT);
  Serial.println("✓ Display initialized");

  // Configure MQTT Topics
  sprintf(TOPIC_DISPLAY, "school/classroom/%s/display", DEVICE_ID);
  sprintf(TOPIC_DISPLAY_ALL, "school/classroom/all/display");
  sprintf(TOPIC_STATUS, "school/classroom/%s/status", DEVICE_ID);

  Serial.print("Individual topic: ");
  Serial.println(TOPIC_DISPLAY);
  Serial.print("Broadcast topic: ");
  Serial.println(TOPIC_DISPLAY_ALL);
  Serial.print("Status topic: ");
  Serial.println(TOPIC_STATUS);

  // Connect to WiFi
  connectWiFi();

  // Configure MQTT
  mqttClient.setServer(MQTT_BROKER, MQTT_PORT);
  mqttClient.setCallback(mqttCallback);
  mqttClient.setBufferSize(512);

  Serial.println("\n✓ Setup complete!\n");
}

// ==========================================
// MAIN LOOP
// ==========================================
void loop() {
  // Maintain MQTT connection
  if (!mqttClient.connected()) {
    reconnectMQTT();
  }
  mqttClient.loop();

  // Update display animation
  if (display.displayAnimate()) {
    display.displayReset();
  }

  // Send status update periodically
  if (millis() - lastStatusUpdate > STATUS_INTERVAL) {
    sendStatus();
    lastStatusUpdate = millis();
  }
}

// ==========================================
// WiFi CONNECTION FUNCTION
// ==========================================
void connectWiFi() {
  Serial.print("\nConnecting to WiFi: ");
  Serial.println(WIFI_SSID);

  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 30) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✓ WiFi Connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
    Serial.print("Signal Strength (RSSI): ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
  } else {
    Serial.println("\n✗ WiFi Connection Failed!");
    Serial.println("Please check:");
    Serial.println("  1. WiFi SSID and password are correct");
    Serial.println("  2. WiFi is 2.4GHz (ESP32 doesn't support 5GHz)");
    Serial.println("  3. Router is powered on and in range");
  }
}

// ==========================================
// MQTT CONNECTION FUNCTION
// ==========================================
void reconnectMQTT() {
  while (!mqttClient.connected()) {
    Serial.print("\nConnecting to MQTT broker at ");
    Serial.print(MQTT_BROKER);
    Serial.print(":");
    Serial.print(MQTT_PORT);
    Serial.print("...");

    String clientId = "ESP32-";
    clientId += DEVICE_ID;
    clientId += "-";
    clientId += String(random(0xffff), HEX);

    bool connected;
    if (strlen(MQTT_USER) > 0) {
      connected = mqttClient.connect(clientId.c_str(), MQTT_USER, MQTT_PASSWORD);
    } else {
      connected = mqttClient.connect(clientId.c_str());
    }

    if (connected) {
      Serial.println(" ✓ Connected!");

      // Subscribe to individual topic
      mqttClient.subscribe(TOPIC_DISPLAY, 1);
      Serial.print("✓ Subscribed to: ");
      Serial.println(TOPIC_DISPLAY);

      // Subscribe to broadcast topic
      mqttClient.subscribe(TOPIC_DISPLAY_ALL, 1);
      Serial.print("✓ Subscribed to: ");
      Serial.println(TOPIC_DISPLAY_ALL);

      // Send initial status
      sendStatus();
    } else {
      Serial.print(" ✗ Failed! RC=");
      Serial.println(mqttClient.state());
      Serial.println("Error codes:");
      Serial.println("  -4: Connection timeout");
      Serial.println("  -3: Connection lost");
      Serial.println("  -2: Connect failed");
      Serial.println("  -1: Disconnected");
      Serial.println("   1: Bad protocol");
      Serial.println("   2: Bad client ID");
      Serial.println("   3: Unavailable");
      Serial.println("   4: Bad credentials");
      Serial.println("   5: Unauthorized");
      Serial.println("\nRetrying in 5 seconds...");
      delay(5000);
    }
  }
}

// ==========================================
// MQTT MESSAGE CALLBACK
// ==========================================
void mqttCallback(char* topic, byte* payload, unsigned int length) {
  Serial.println("\n--- Incoming Message ---");
  Serial.print("Topic: ");
  Serial.println(topic);

  // Convert payload to string
  char message[length + 1];
  memcpy(message, payload, length);
  message[length] = '\0';

  Serial.print("Payload: ");
  Serial.println(message);

  // Parse JSON
  StaticJsonDocument<256> doc;
  DeserializationError error = deserializeJson(doc, message);

  if (error) {
    Serial.print("✗ JSON parsing failed: ");
    Serial.println(error.c_str());
    return;
  }

  // Extract values with defaults
  const char* text = doc["text"] | "No message";
  int brightness = doc["brightness"] | 8;
  int duration = doc["duration"] | 0;

  Serial.print("Text: ");
  Serial.println(text);
  Serial.print("Brightness: ");
  Serial.println(brightness);
  Serial.print("Duration: ");
  Serial.println(duration);

  // Update the display
  updateDisplay(text, brightness);

  Serial.println("--- Message Processed ---\n");
}

// ==========================================
// SEND STATUS FUNCTION
// ==========================================
void sendStatus() {
  StaticJsonDocument<256> doc;

  doc["online"] = true;
  doc["deviceId"] = DEVICE_ID;
  doc["lastMessage"] = currentMessage;
  doc["brightness"] = currentBrightness;
  doc["uptime"] = millis() / 1000;
  doc["rssi"] = WiFi.RSSI();
  doc["ip"] = WiFi.localIP().toString();
  doc["freeHeap"] = ESP.getFreeHeap();

  char buffer[256];
  serializeJson(doc, buffer);

  if (mqttClient.publish(TOPIC_STATUS, buffer, true)) {
    Serial.println("✓ Status published");
  } else {
    Serial.println("✗ Failed to publish status");
  }
}

// ==========================================
// UPDATE DISPLAY FUNCTION
// ==========================================
void updateDisplay(const char* text, int brightness) {
  // Store current values
  currentMessage = String(text);
  currentBrightness = brightness;

  // Constrain brightness to valid range (0-15)
  brightness = constrain(brightness, 0, 15);

  // Update display settings
  display.setIntensity(brightness);
  display.displayClear();

  // Show scrolling text
  display.displayText(text, PA_CENTER, 100, 0, PA_SCROLL_LEFT, PA_SCROLL_LEFT);

  Serial.println("✓ Display updated");
  Serial.print("  Message: ");
  Serial.println(text);
  Serial.print("  Brightness: ");
  Serial.println(brightness);
}
```

---

## ⚙️ **Arduino IDE Settings**

### **Board Configuration:**

1. **Tools → Board → ESP32 Arduino → ESP32 Dev Module**
2. **Tools → Upload Speed → 115200**
3. **Tools → Flash Frequency → 80MHz**
4. **Tools → Flash Mode → QIO**
5. **Tools → Flash Size → 4MB (32Mb)**
6. **Tools → Partition Scheme → Default 4MB**
7. **Tools → Core Debug Level → None**
8. **Tools → Port → Select your COM port**

---

## 📝 **Configuration Steps**

### **1. Edit WiFi Settings (Lines 24-25):**

```cpp
const char* WIFI_SSID = "YOUR_WIFI_NAME";        // Your WiFi name
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD"; // Your WiFi password
```

**Example:**

```cpp
const char* WIFI_SSID = "HomeWiFi";
const char* WIFI_PASSWORD = "MyPassword123";
```

### **2. Edit MQTT Broker IP (Line 28):**

```cpp
const char* MQTT_BROKER = "192.168.1.7";  // Your PC's IP address
```

**To find your PC's IP:** Open PowerShell and run:

```powershell
ipconfig
```

Look for "IPv4 Address" (usually 192.168.x.x)

### **3. Edit Device ID (Line 21):**

**For each device, change this line:**

```cpp
// Device 1:
const char* DEVICE_ID = "class01";

// Device 2:
const char* DEVICE_ID = "class02";

// Device 3:
const char* DEVICE_ID = "class03";

// ... and so on up to class10
```

---

## 🔧 **Upload Process**

### **Step-by-Step:**

1. ✅ Wire ESP32 to MAX7219 (see pin diagram above)
2. ✅ Connect ESP32 to PC via USB cable
3. ✅ Open Arduino IDE
4. ✅ Copy the complete code above
5. ✅ Edit WiFi credentials
6. ✅ Edit MQTT broker IP
7. ✅ Edit device ID
8. ✅ Select correct board and port
9. ✅ Click **Upload** button (→)
10. ✅ Open **Serial Monitor** (Ctrl+Shift+M)
11. ✅ Set baud rate to **115200**
12. ✅ Watch for connection messages

---

## ✅ **Verification**

### **Serial Monitor Should Show:**

```
╔════════════════════════════════════════╗
║  ESP32 Classroom Display Controller   ║
╚════════════════════════════════════════╝

Device ID: class01
Initializing display...
✓ Display initialized
Individual topic: school/classroom/class01/display
Broadcast topic: school/classroom/all/display
Status topic: school/classroom/class01/status

Connecting to WiFi: HomeWiFi
..........
✓ WiFi Connected!
IP Address: 192.168.1.105
Signal Strength (RSSI): -45 dBm

✓ Setup complete!

Connecting to MQTT broker at 192.168.1.7:1883... ✓ Connected!
✓ Subscribed to: school/classroom/class01/display
✓ Subscribed to: school/classroom/all/display
✓ Status published
```

### **Dashboard Should Show:**

- 🟢 Green indicator for device (online)
- Device ID displayed correctly
- Can send test message

---

## 🎨 **Display Effects**

### **Available Text Animations:**

You can change the animation by modifying line in `updateDisplay()` function:

```cpp
// Current (Scroll Left):
display.displayText(text, PA_CENTER, 100, 0, PA_SCROLL_LEFT, PA_SCROLL_LEFT);

// Other options:
display.displayText(text, PA_CENTER, 0, 0, PA_PRINT, PA_NO_EFFECT);           // Static
display.displayText(text, PA_CENTER, 100, 0, PA_SCROLL_RIGHT, PA_SCROLL_RIGHT); // Scroll Right
display.displayText(text, PA_CENTER, 100, 0, PA_SCROLL_UP, PA_SCROLL_UP);       // Scroll Up
display.displayText(text, PA_CENTER, 100, 0, PA_SCROLL_DOWN, PA_SCROLL_DOWN);   // Scroll Down
display.displayText(text, PA_CENTER, 50, 0, PA_WIPE_CURSOR, PA_WIPE_CURSOR);    // Wipe effect
```

---

## 🧪 **Testing**

### **Test 1: Display Test**

After upload, display should show "Starting..." scrolling.

### **Test 2: WiFi Test**

Serial monitor should show WiFi connected with IP address.

### **Test 3: MQTT Test**

Serial monitor should show "Connected" to MQTT broker.

### **Test 4: Dashboard Test**

1. Open http://192.168.1.7:3000
2. Login (admin / admin123)
3. Find your device card
4. Send test message
5. Display should update

### **Test 5: Command Line Test**

```powershell
mosquitto_pub -h 192.168.1.7 -t "school/classroom/class01/display" -m "{\"text\":\"Hello World\",\"brightness\":8,\"duration\":0}" -r
```

---

## ❌ **Troubleshooting**

### **Display doesn't light up:**

- Check power (VCC to 5V)
- Check ground (GND to GND)
- Verify wiring matches diagram
- Try different USB port/cable

### **WiFi won't connect:**

- Verify SSID and password are correct
- Ensure WiFi is 2.4GHz (not 5GHz)
- Check router allows 10+ devices
- Move ESP32 closer to router

### **MQTT won't connect:**

- Verify MQTT_BROKER IP is correct
- Ensure Mosquitto is running: `net start mosquitto`
- Check firewall allows port 1883
- Try pinging PC from another device

### **Display shows garbage:**

- Check HARDWARE_TYPE matches your display
- Try: `MD_MAX72XX::PAROLA_HW` or `MD_MAX72XX::GENERIC_HW`
- Verify CLK and DIN aren't swapped

### **Upload fails:**

- Hold BOOT button while uploading
- Try different USB cable
- Reduce upload speed to 115200
- Check correct COM port selected

---

## 📦 **Shopping List**

| Item                      | Quantity | Approx. Price |
| ------------------------- | -------- | ------------- |
| ESP32 Dev Board           | 10       | $3-5 each     |
| MAX7219 4-in-1 LED Matrix | 10       | $3-4 each     |
| Jumper Wires (Pack)       | 1 pack   | $2-3          |
| Micro USB Cables          | 10       | $1-2 each     |
| 5V Power Adapters         | 10       | $3-5 each     |
| **Total per device**      | 1        | **~$10-15**   |

---

## 🎯 **Quick Reference**

### **Device IDs:**

class01, class02, class03, class04, class05, class06, class07, class08, class09, class10

### **MQTT Topics:**

- Individual: `school/classroom/{device_id}/display`
- Broadcast: `school/classroom/all/display`
- Status: `school/classroom/{device_id}/status`

### **Dashboard Access:**

- Local: http://localhost:3000
- Network: http://192.168.1.7:3000
- Login: admin / admin123

### **JSON Message Format:**

```json
{
  "text": "Your message here",
  "brightness": 8,
  "duration": 0
}
```

---

## 🚀 **You're Ready!**

1. ✅ Copy the code
2. ✅ Install libraries
3. ✅ Wire the display
4. ✅ Edit WiFi and MQTT settings
5. ✅ Upload to ESP32
6. ✅ Repeat for all 10 devices
7. ✅ Control from dashboard!

**That's it! Plug and play! 🎉**

---

**Need help? Check TROUBLESHOOTING.md or open Serial Monitor at 115200 baud.**

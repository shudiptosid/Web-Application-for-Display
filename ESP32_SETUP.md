# ESP32 Device Configuration Guide

This guide explains how to configure your ESP32 devices to work with the classroom display controller.

## Required Libraries

Install these libraries in Arduino IDE:

```
- PubSubClient (for MQTT)
- MD_Parola (for MAX7219 control)
- MD_MAX72XX (for MAX7219)
- ArduinoJson (for JSON parsing)
- WiFi (built-in ESP32)
```

## Hardware Connections

### MAX7219 to ESP32

```
MAX7219     ESP32
---------   -------
VCC    -->  5V
GND    -->  GND
DIN    -->  GPIO 23 (MOSI)
CS     -->  GPIO 5
CLK    -->  GPIO 18 (SCK)
```

## Sample ESP32 Code

```cpp
#include <WiFi.h>
#include <PubSubClient.h>
#include <MD_Parola.h>
#include <MD_MAX72xx.h>
#include <ArduinoJson.h>

// ===== CONFIGURATION =====
// WiFi Settings
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// MQTT Settings
const char* MQTT_BROKER = "192.168.1.100";  // Your MQTT broker IP
const int MQTT_PORT = 1883;
const char* MQTT_USER = "";  // Leave empty if no auth
const char* MQTT_PASSWORD = "";

// Device Configuration
const char* DEVICE_ID = "class01";  // Change for each device

// MAX7219 Configuration
#define HARDWARE_TYPE MD_MAX72XX::FC16_HW
#define MAX_DEVICES 4
#define CS_PIN 5

// Topics
char TOPIC_DISPLAY[50];
char TOPIC_DISPLAY_ALL[50];
char TOPIC_STATUS[50];

// ===== OBJECTS =====
WiFiClient espClient;
PubSubClient mqttClient(espClient);
MD_Parola display = MD_Parola(HARDWARE_TYPE, CS_PIN, MAX_DEVICES);

// ===== VARIABLES =====
unsigned long lastStatusUpdate = 0;
const unsigned long STATUS_INTERVAL = 10000; // 10 seconds
String currentMessage = "";
int currentBrightness = 8;

// ===== SETUP =====
void setup() {
  Serial.begin(115200);
  Serial.println("\n\nESP32 Classroom Display Starting...");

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

  Serial.println("Setup complete!");
}

// ===== LOOP =====
void loop() {
  // Maintain MQTT connection
  if (!mqttClient.connected()) {
    reconnectMQTT();
  }
  mqttClient.loop();

  // Update display animation
  if (display.displayAnimate()) {
    // Animation complete, restart
    display.displayReset();
  }

  // Send status update periodically
  if (millis() - lastStatusUpdate > STATUS_INTERVAL) {
    sendStatus();
    lastStatusUpdate = millis();
  }
}

// ===== WiFi Functions =====
void connectWiFi() {
  Serial.print("Connecting to WiFi");
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\nWiFi connected!");
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\nWiFi connection failed!");
  }
}

// ===== MQTT Functions =====
void reconnectMQTT() {
  while (!mqttClient.connected()) {
    Serial.print("Connecting to MQTT...");

    String clientId = "ESP32-";
    clientId += DEVICE_ID;

    if (mqttClient.connect(clientId.c_str(), MQTT_USER, MQTT_PASSWORD)) {
      Serial.println("connected!");

      // Subscribe to topics
      mqttClient.subscribe(TOPIC_DISPLAY, 1);
      mqttClient.subscribe(TOPIC_DISPLAY_ALL, 1);

      Serial.print("Subscribed to: ");
      Serial.println(TOPIC_DISPLAY);
      Serial.print("Subscribed to: ");
      Serial.println(TOPIC_DISPLAY_ALL);

      // Send initial status
      sendStatus();
    } else {
      Serial.print("failed, rc=");
      Serial.print(mqttClient.state());
      Serial.println(" retrying in 5s");
      delay(5000);
    }
  }
}

void mqttCallback(char* topic, byte* payload, unsigned int length) {
  Serial.print("Message on topic: ");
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
    Serial.print("JSON parse failed: ");
    Serial.println(error.c_str());
    return;
  }

  // Extract values
  const char* text = doc["text"];
  int brightness = doc["brightness"] | 8;
  int duration = doc["duration"] | 0;

  // Update display
  updateDisplay(text, brightness);

  Serial.print("Updated display: ");
  Serial.println(text);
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

  Serial.println("Status sent");
}

// ===== Display Functions =====
void updateDisplay(const char* text, int brightness) {
  currentMessage = String(text);
  currentBrightness = brightness;

  // Set brightness (0-15)
  display.setIntensity(brightness);

  // Update text
  display.displayClear();
  display.displayText(text, PA_CENTER, 100, 0, PA_SCROLL_LEFT, PA_SCROLL_LEFT);

  Serial.print("Display updated: ");
  Serial.print(text);
  Serial.print(" (brightness: ");
  Serial.print(brightness);
  Serial.println(")");
}
```

## Configuration Steps

### 1. Set Device ID

Each device needs a unique ID. Change this line:

```cpp
const char* DEVICE_ID = "class01";  // class01, class02, ..., class10
```

### 2. Set WiFi Credentials

```cpp
const char* WIFI_SSID = "YOUR_WIFI_SSID";
const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";
```

### 3. Set MQTT Broker Address

```cpp
const char* MQTT_BROKER = "192.168.1.100";  // Your server IP
```

### 4. Upload to ESP32

1. Connect ESP32 via USB
2. Select correct board: **ESP32 Dev Module**
3. Select correct COM port
4. Click Upload

### 5. Monitor Serial Output

Open Serial Monitor (115200 baud) to verify:

- WiFi connection
- MQTT connection
- Message reception

## Testing

### Test from Web Dashboard

1. Login to dashboard
2. Select a classroom
3. Enter test message
4. Click "Update Display"

### Test with MQTT Client

```bash
# Publish test message
mosquitto_pub -t "school/classroom/class01/display" \
  -m '{"text":"Hello World","brightness":8,"duration":0}' \
  -r

# Subscribe to status
mosquitto_sub -t "school/classroom/class01/status" -v
```

## Troubleshooting

### WiFi Not Connecting

- Check SSID and password
- Ensure 2.4GHz WiFi (ESP32 doesn't support 5GHz)
- Check signal strength

### MQTT Not Connecting

- Verify broker IP address
- Check broker is running
- Verify network connectivity
- Check firewall settings

### Display Not Working

- Check wiring connections
- Verify CS_PIN matches hardware
- Test display with example sketches
- Check power supply (5V sufficient)

### Messages Not Received

- Check MQTT subscriptions in serial monitor
- Verify topic names match
- Check JSON format
- Monitor broker logs

## Advanced Features

### Add WiFi Manager

```cpp
#include <WiFiManager.h>

WiFiManager wm;
wm.autoConnect("ESP32-Setup");
```

### OTA Updates

```cpp
#include <ArduinoOTA.h>

ArduinoOTA.begin();
// In loop()
ArduinoOTA.handle();
```

### Multiple Display Effects

```cpp
// Different text effects
display.displayText(text, PA_CENTER, 50, 0, PA_SCROLL_UP, PA_SCROLL_UP);
display.displayText(text, PA_CENTER, 50, 0, PA_PRINT, PA_NO_EFFECT);
```

## Production Checklist

- [ ] Unique DEVICE_ID for each device
- [ ] WiFi credentials configured
- [ ] MQTT broker IP set correctly
- [ ] Display wiring verified
- [ ] Serial output checked
- [ ] Test message received
- [ ] Status publishing confirmed
- [ ] Power supply adequate
- [ ] Physical mounting secure
- [ ] Label device with classroom ID

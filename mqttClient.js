const mqtt = require("mqtt");
const config = require("./config");

class MQTTClient {
  constructor() {
    this.client = null;
    this.deviceStatus = {};
    this.commandHistory = [];
    this.maxHistorySize = 20;
  }

  connect() {
    return new Promise((resolve, reject) => {
      const options = {
        ...config.mqtt.options,
      };

      if (config.mqtt.username) {
        options.username = config.mqtt.username;
        options.password = config.mqtt.password;
      }

      this.client = mqtt.connect(config.mqtt.broker, options);

      // Timeout to resolve even if connection fails
      const connectionTimeout = setTimeout(() => {
        console.log("⚠️  MQTT broker not available - continuing without MQTT");
        console.log("⚠️  Server will work, but devices won't receive messages");
        console.log("💡 To fix: Install and start Mosquitto MQTT broker");
        resolve();
      }, 5000);

      this.client.on("connect", () => {
        clearTimeout(connectionTimeout);
        console.log("✅ Connected to MQTT broker");

        // Subscribe to device status updates
        this.client.subscribe(config.topics.status, { qos: 1 }, (err) => {
          if (err) {
            console.error("❌ Failed to subscribe to status topics:", err);
          } else {
            console.log("✅ Subscribed to device status topics");
          }
        });

        resolve();
      });

      this.client.on("error", (error) => {
        console.error("❌ MQTT Connection Error:", error.message);
        // Don't reject - let timeout handle it
      });

      this.client.on("message", (topic, message) => {
        this.handleMessage(topic, message);
      });

      this.client.on("reconnect", () => {
        console.log("🔄 Reconnecting to MQTT broker...");
      });

      this.client.on("offline", () => {
        console.log("📴 MQTT client is offline");
      });
    });
  }

  handleMessage(topic, message) {
    try {
      const payload = JSON.parse(message.toString());

      // Extract device ID from topic: school/classroom/class01/status
      const topicParts = topic.split("/");
      const deviceId = topicParts[2];

      if (topic.includes("/status")) {
        this.deviceStatus[deviceId] = {
          ...payload,
          lastUpdate: new Date().toISOString(),
          online: true,
        };
        console.log(`📊 Status update from ${deviceId}:`, payload);
      }
    } catch (error) {
      console.error("❌ Error parsing MQTT message:", error);
    }
  }

  publishToDevice(deviceId, text, brightness = 8, duration = 0) {
    return new Promise((resolve, reject) => {
      if (!this.client || !this.client.connected) {
        console.warn(`⚠️  MQTT not connected - cannot send to ${deviceId}`);
        reject(new Error("MQTT broker not connected"));
        return;
      }

      const topic = config.topics.display.replace("{device_id}", deviceId);
      const payload = {
        text,
        brightness,
        duration,
      };

      this.client.publish(
        topic,
        JSON.stringify(payload),
        { qos: 1, retain: true },
        (err) => {
          if (err) {
            console.error(`❌ Failed to publish to ${deviceId}:`, err);
            reject(err);
          } else {
            console.log(`✅ Published to ${deviceId}: ${text}`);

            // Add to command history
            this.addToHistory({
              deviceId,
              text,
              brightness,
              duration,
              timestamp: new Date().toISOString(),
            });

            resolve({ success: true, deviceId, payload });
          }
        }
      );
    });
  }

  publishToAllDevices(text, brightness = 8, duration = 0) {
    return new Promise((resolve, reject) => {
      if (!this.client || !this.client.connected) {
        console.warn(
          "⚠️  MQTT not connected - cannot broadcast to all devices"
        );
        reject(new Error("MQTT broker not connected"));
        return;
      }

      const topic = config.topics.displayAll;
      const payload = {
        text,
        brightness,
        duration,
      };

      this.client.publish(
        topic,
        JSON.stringify(payload),
        { qos: 1, retain: true },
        (err) => {
          if (err) {
            console.error("❌ Failed to publish to all devices:", err);
            reject(err);
          } else {
            console.log(`✅ Published to ALL devices: ${text}`);

            // Add to command history
            this.addToHistory({
              deviceId: "ALL",
              text,
              brightness,
              duration,
              timestamp: new Date().toISOString(),
            });

            resolve({ success: true, deviceId: "ALL", payload });
          }
        }
      );
    });
  }

  addToHistory(command) {
    this.commandHistory.unshift(command);
    if (this.commandHistory.length > this.maxHistorySize) {
      this.commandHistory = this.commandHistory.slice(0, this.maxHistorySize);
    }
  }

  getDeviceStatus() {
    const status = {};

    // Mark devices as offline if no update in last 30 seconds
    const now = Date.now();
    const timeout = 30000; // 30 seconds

    config.devices.forEach((deviceId) => {
      if (this.deviceStatus[deviceId]) {
        const lastUpdate = new Date(
          this.deviceStatus[deviceId].lastUpdate
        ).getTime();
        const isOnline = now - lastUpdate < timeout;

        status[deviceId] = {
          ...this.deviceStatus[deviceId],
          online: isOnline,
        };
      } else {
        status[deviceId] = {
          online: false,
          lastUpdate: null,
        };
      }
    });

    return status;
  }

  getCommandHistory() {
    return this.commandHistory;
  }

  disconnect() {
    if (this.client) {
      this.client.end();
      console.log("🔌 Disconnected from MQTT broker");
    }
  }
}

module.exports = new MQTTClient();

const express = require("express");
const session = require("express-session");
const cors = require("cors");
const path = require("path");
const config = require("./config");
const mqttClient = require("./mqttClient");
const auth = require("./auth");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  session({
    secret: config.server.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // Set to true if using HTTPS
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  })
);

// Serve static files from 'public' directory
app.use(express.static(path.join(__dirname, "public")));

// Authentication routes
app.post("/api/auth/login", auth.login);
app.post("/api/auth/logout", auth.logout);
app.get("/api/auth/check", auth.checkAuth);

// Protected API routes
app.use("/api/display", auth.requireAuth);
app.use("/api/status", auth.requireAuth);
app.use("/api/history", auth.requireAuth);

// API Routes

// Get device status
app.get("/api/status", (req, res) => {
  try {
    const status = mqttClient.getDeviceStatus();
    res.json({
      success: true,
      status,
      devices: config.devices,
    });
  } catch (error) {
    console.error("❌ Error getting status:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get device status",
    });
  }
});

// Get command history
app.get("/api/history", (req, res) => {
  try {
    const history = mqttClient.getCommandHistory();
    res.json({
      success: true,
      history,
    });
  } catch (error) {
    console.error("❌ Error getting history:", error);
    res.status(500).json({
      success: false,
      error: "Failed to get command history",
    });
  }
});

// Update individual device display
app.post("/api/display/:device_id", async (req, res) => {
  try {
    const { device_id } = req.params;
    const { text, brightness = 8, duration = 0 } = req.body;

    // Validate device ID
    if (!config.devices.includes(device_id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid device ID: ${device_id}`,
      });
    }

    // Validate text
    if (!text || typeof text !== "string") {
      return res.status(400).json({
        success: false,
        error: "Text is required and must be a string",
      });
    }

    // Validate brightness (0-15)
    const brightnessValue = parseInt(brightness);
    if (isNaN(brightnessValue) || brightnessValue < 0 || brightnessValue > 15) {
      return res.status(400).json({
        success: false,
        error: "Brightness must be between 0 and 15",
      });
    }

    // Publish to device
    const result = await mqttClient.publishToDevice(
      device_id,
      text,
      brightnessValue,
      parseInt(duration) || 0
    );

    res.json(result);
  } catch (error) {
    console.error("❌ Error updating device:", error);
    res.status(503).json({
      success: false,
      error: "MQTT broker not connected. Please install and start Mosquitto.",
    });
  }
});

// Update all devices
app.post("/api/display/all", async (req, res) => {
  try {
    const { text, brightness = 8, duration = 0 } = req.body;

    // Validate text
    if (!text || typeof text !== "string") {
      return res.status(400).json({
        success: false,
        error: "Text is required and must be a string",
      });
    }

    // Validate brightness (0-15)
    const brightnessValue = parseInt(brightness);
    if (isNaN(brightnessValue) || brightnessValue < 0 || brightnessValue > 15) {
      return res.status(400).json({
        success: false,
        error: "Brightness must be between 0 and 15",
      });
    }

    // Publish to all devices
    const result = await mqttClient.publishToAllDevices(
      text,
      brightnessValue,
      parseInt(duration) || 0
    );

    res.json(result);
  } catch (error) {
    console.error("❌ Error updating all devices:", error);
    res.status(503).json({
      success: false,
      error: "MQTT broker not connected. Please install and start Mosquitto.",
    });
  }
});

// Get device list
app.get("/api/devices", auth.requireAuth, (req, res) => {
  res.json({
    success: true,
    devices: config.devices,
  });
});

// Root route - serve dashboard
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("❌ Server Error:", err);
  res.status(500).json({
    success: false,
    error: "Internal server error",
  });
});

// Initialize MQTT and start server
async function startServer() {
  try {
    // Connect to MQTT broker (non-blocking)
    // await mqttClient.connect();

    // Start Express server
    app.listen(config.server.port, () => {
      console.log("\n========================================");
      console.log(`📡 ESP32 Classroom Display Controller`);
      console.log(
        `🌐 Server running on http://localhost:${config.server.port}`
      );
      // console.log(`📊 MQTT Broker: ${config.mqtt.broker}`);
      console.log(
        `🔐 Login: ${config.auth.username} / ${config.auth.password}`
      );
      console.log("========================================\n");
      // console.log("💡 To install MQTT broker (Mosquitto):");
      // console.log("   Windows: https://mosquitto.org/download/");
      // console.log("   Linux: sudo apt-get install mosquitto");
      // console.log("🚀 ========================================\n");
    });
  } catch (error) {
    console.error("⚠️  Warning during startup:", error.message);
    console.log("⏩ Starting server anyway...\n");

    // Start Express server even if MQTT fails
    app.listen(config.server.port, () => {
      console.log("\n========================================");
      console.log(`📡 ESP32 Classroom Display Controller`);
      console.log(
        `🌐 Server running on http://localhost:${config.server.port}`
      );
      // console.log(`⚠️  MQTT Broker: NOT CONNECTED`);
      console.log(
        `🔐 Login: ${config.auth.username} / ${config.auth.password}`
      );
      console.log("========================================\n");
      // console.log("⚠️  MQTT broker is not running!");
      // console.log("💡 To install MQTT broker (Mosquitto):");
      // console.log("   Windows: https://mosquitto.org/download/");
      // console.log("   Linux: sudo apt-get install mosquitto");
      // console.log("🚀 ========================================\n");
    });
  }
}

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n⏹️  Shutting down gracefully...");
  mqttClient.disconnect();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("\n⏹️  Shutting down gracefully...");
  mqttClient.disconnect();
  process.exit(0);
});

// Start the server
startServer();

module.exports = app;

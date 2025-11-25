require("dotenv").config();

module.exports = {
  mqtt: {
    broker: process.env.MQTT_BROKER || "mqtt://localhost:1883",
    username: process.env.MQTT_USERNAME || "",
    password: process.env.MQTT_PASSWORD || "",
    options: {
      clientId: `classroom-web-${Math.random().toString(16).substr(2, 8)}`,
      clean: true,
      connectTimeout: 4000,
      reconnectPeriod: 1000,
    },
  },
  server: {
    port: process.env.PORT || 3000,
    sessionSecret: process.env.SESSION_SECRET || "change-this-secret-key",
  },
  auth: {
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
  },
  devices: [
    "class01",
    "class02",
    "class03",
    "class04",
    "class05",
    "class06",
    "class07",
    "class08",
    "class09",
    "class10",
  ],
  topics: {
    display: "school/classroom/{device_id}/display",
    displayAll: "school/classroom/all/display",
    status: "school/classroom/+/status",
  },
};

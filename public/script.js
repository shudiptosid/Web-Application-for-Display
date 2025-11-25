// Global state
let deviceStatus = {};
let updateInterval = null;

// DOM Elements
const loginScreen = document.getElementById("loginScreen");
const dashboardScreen = document.getElementById("dashboardScreen");
const loginForm = document.getElementById("loginForm");
const logoutBtn = document.getElementById("logoutBtn");
const userInfo = document.getElementById("userInfo");
const devicesGrid = document.getElementById("devicesGrid");
const commandHistory = document.getElementById("commandHistory");
const toast = document.getElementById("toast");

// Send to All elements
const allText = document.getElementById("allText");
const allBrightness = document.getElementById("allBrightness");
const allBrightnessValue = document.getElementById("allBrightnessValue");
const sendAllBtn = document.getElementById("sendAllBtn");

// API Base URL
const API_BASE = window.location.origin;

// ===== Utility Functions =====

function showToast(message, type = "info") {
  toast.textContent = message;
  toast.className = `toast ${type} show`;

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now - date;

  // If less than 1 minute ago
  if (diff < 60000) {
    return "Just now";
  }

  // If less than 1 hour ago
  if (diff < 3600000) {
    const minutes = Math.floor(diff / 60000);
    return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
  }

  // If today
  if (date.toDateString() === now.toDateString()) {
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  // Otherwise show date and time
  return date.toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ===== Authentication =====

async function checkAuth() {
  try {
    const response = await fetch(`${API_BASE}/api/auth/check`);
    const data = await response.json();

    if (data.authenticated) {
      showDashboard(data.username);
    } else {
      showLogin();
    }
  } catch (error) {
    console.error("Auth check failed:", error);
    showLogin();
  }
}

function showLogin() {
  loginScreen.style.display = "flex";
  dashboardScreen.style.display = "none";
  stopStatusUpdates();
}

function showDashboard(username) {
  loginScreen.style.display = "none";
  dashboardScreen.style.display = "block";
  userInfo.textContent = `Logged in as: ${username}`;

  // Initialize dashboard
  initializeDashboard();
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    const response = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    const data = await response.json();

    if (data.success) {
      showToast("Login successful!", "success");
      showDashboard(data.username);
    } else {
      showToast(data.error || "Login failed", "error");
    }
  } catch (error) {
    console.error("Login error:", error);
    showToast("Login failed. Please try again.", "error");
  }
});

logoutBtn.addEventListener("click", async () => {
  try {
    await fetch(`${API_BASE}/api/auth/logout`, { method: "POST" });
    showToast("Logged out successfully", "info");
    showLogin();
  } catch (error) {
    console.error("Logout error:", error);
  }
});

// ===== Dashboard Initialization =====

function initializeDashboard() {
  renderDeviceCards();
  updateStatus();
  updateHistory();
  startStatusUpdates();
}

function renderDeviceCards() {
  const devices = [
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
  ];

  devicesGrid.innerHTML = devices
    .map(
      (deviceId) => `
        <div class="device-card" data-device="${deviceId}">
            <div class="device-header">
                <div class="device-id">${deviceId.toUpperCase()}</div>
                <div class="status-indicator status-offline" id="status-${deviceId}"></div>
            </div>
            <div class="device-status" id="status-text-${deviceId}">
                Status: Offline
            </div>
            <div class="device-controls">
                <div class="form-group">
                    <label for="text-${deviceId}">Message</label>
                    <input type="text" id="text-${deviceId}" placeholder="Enter message" maxlength="100">
                </div>
                <div class="form-group">
                    <label for="brightness-${deviceId}">
                        Brightness: <span id="brightness-value-${deviceId}">8</span>
                    </label>
                    <input type="range" id="brightness-${deviceId}" min="0" max="15" value="8">
                </div>
                <button class="btn btn-primary btn-large" onclick="updateDevice('${deviceId}')">
                    Update Display
                </button>
            </div>
        </div>
    `
    )
    .join("");

  // Add brightness slider listeners
  devices.forEach((deviceId) => {
    const slider = document.getElementById(`brightness-${deviceId}`);
    const valueDisplay = document.getElementById(
      `brightness-value-${deviceId}`
    );

    slider.addEventListener("input", (e) => {
      valueDisplay.textContent = e.target.value;
    });
  });
}

// ===== Status Updates =====

async function updateStatus() {
  try {
    const response = await fetch(`${API_BASE}/api/status`);
    const data = await response.json();

    if (data.success) {
      deviceStatus = data.status;
      updateDeviceUI();
    }
  } catch (error) {
    console.error("Failed to fetch status:", error);
  }
}

function updateDeviceUI() {
  Object.keys(deviceStatus).forEach((deviceId) => {
    const status = deviceStatus[deviceId];
    const statusIndicator = document.getElementById(`status-${deviceId}`);
    const statusText = document.getElementById(`status-text-${deviceId}`);

    if (statusIndicator) {
      if (status.online) {
        statusIndicator.className = "status-indicator status-online";
        statusText.textContent = `Status: Online`;
      } else {
        statusIndicator.className = "status-indicator status-offline";
        statusText.textContent = `Status: Offline`;
      }
    }
  });
}

function startStatusUpdates() {
  // Update every 5 seconds
  updateInterval = setInterval(() => {
    updateStatus();
    updateHistory();
  }, 5000);
}

function stopStatusUpdates() {
  if (updateInterval) {
    clearInterval(updateInterval);
    updateInterval = null;
  }
}

// ===== Command History =====

async function updateHistory() {
  try {
    const response = await fetch(`${API_BASE}/api/history`);
    const data = await response.json();

    if (data.success) {
      renderHistory(data.history);
    }
  } catch (error) {
    console.error("Failed to fetch history:", error);
  }
}

function renderHistory(history) {
  if (!history || history.length === 0) {
    commandHistory.innerHTML =
      '<div class="history-empty">No commands sent yet</div>';
    return;
  }

  commandHistory.innerHTML = history
    .map(
      (cmd) => `
        <div class="history-item">
            <div class="history-header">
                <span class="history-device">${
                  cmd.deviceId === "ALL"
                    ? "📢 ALL DEVICES"
                    : cmd.deviceId.toUpperCase()
                }</span>
                <span class="history-time">${formatTimestamp(
                  cmd.timestamp
                )}</span>
            </div>
            <div class="history-text">${escapeHtml(cmd.text)}</div>
            <div class="history-meta">Brightness: ${
              cmd.brightness
            } | Duration: ${cmd.duration}s</div>
        </div>
    `
    )
    .join("");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// ===== Device Control =====

async function updateDevice(deviceId) {
  const textInput = document.getElementById(`text-${deviceId}`);
  const brightnessInput = document.getElementById(`brightness-${deviceId}`);

  const text = textInput.value.trim();
  const brightness = parseInt(brightnessInput.value);

  if (!text) {
    showToast("Please enter a message", "error");
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/api/display/${deviceId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        brightness,
        duration: 0,
      }),
    });

    const data = await response.json();

    if (data.success) {
      showToast(
        `✅ Updated ${deviceId.toUpperCase()} successfully!`,
        "success"
      );
      textInput.value = "";
      updateHistory();
    } else {
      showToast(
        `❌ Failed to update ${deviceId.toUpperCase()}: ${data.error}`,
        "error"
      );
    }
  } catch (error) {
    console.error("Update error:", error);
    showToast("Failed to update device. Please try again.", "error");
  }
}

// Make updateDevice available globally
window.updateDevice = updateDevice;

// ===== Send to All Devices =====

allBrightness.addEventListener("input", (e) => {
  allBrightnessValue.textContent = e.target.value;
});

sendAllBtn.addEventListener("click", async () => {
  const text = allText.value.trim();
  const brightness = parseInt(allBrightness.value);

  if (!text) {
    showToast("Please enter a message", "error");
    return;
  }

  // Confirm action
  if (!confirm(`Send "${text}" to ALL devices?`)) {
    return;
  }

  try {
    sendAllBtn.disabled = true;
    sendAllBtn.textContent = "Sending...";

    const response = await fetch(`${API_BASE}/api/display/all`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        brightness,
        duration: 0,
      }),
    });

    const data = await response.json();

    if (data.success) {
      showToast("✅ Message sent to ALL devices!", "success");
      allText.value = "";
      updateHistory();
    } else {
      showToast(`❌ Failed to send: ${data.error}`, "error");
    }
  } catch (error) {
    console.error("Send all error:", error);
    showToast("Failed to send message. Please try again.", "error");
  } finally {
    sendAllBtn.disabled = false;
    sendAllBtn.textContent = "Send to All Devices";
  }
});

// ===== Initialize App =====

document.addEventListener("DOMContentLoaded", () => {
  checkAuth();
});

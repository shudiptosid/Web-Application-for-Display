const config = require("./config");

// Authentication middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.authenticated) {
    return next();
  }

  res.status(401).json({
    success: false,
    error: "Authentication required",
  });
}

// Login route handler
function login(req, res) {
  const { username, password } = req.body;

  if (username === config.auth.username && password === config.auth.password) {
    req.session.authenticated = true;
    req.session.username = username;

    res.json({
      success: true,
      message: "Login successful",
      username,
    });
  } else {
    res.status(401).json({
      success: false,
      error: "Invalid credentials",
    });
  }
}

// Logout route handler
function logout(req, res) {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({
        success: false,
        error: "Logout failed",
      });
    } else {
      res.json({
        success: true,
        message: "Logout successful",
      });
    }
  });
}

// Check authentication status
function checkAuth(req, res) {
  if (req.session && req.session.authenticated) {
    res.json({
      authenticated: true,
      username: req.session.username,
    });
  } else {
    res.json({
      authenticated: false,
    });
  }
}

module.exports = {
  requireAuth,
  login,
  logout,
  checkAuth,
};

# 🚀 Deployment Checklist

Use this checklist to ensure proper deployment of the ESP32 Classroom Display Controller.

## Pre-Deployment

### Server Setup

- [ ] Node.js v14+ installed
- [ ] npm packages installed (`npm install`)
- [ ] MQTT broker (Mosquitto) installed and running
- [ ] `.env` file created and configured
- [ ] Server starts without errors (`npm start`)

### Security Configuration

- [ ] Changed ADMIN_USERNAME from default
- [ ] Changed ADMIN_PASSWORD from default
- [ ] Generated strong SESSION_SECRET
- [ ] Configured MQTT authentication (if needed)

### Network Configuration

- [ ] Server accessible from local network
- [ ] Firewall allows port 3000 (HTTP)
- [ ] Firewall allows port 1883 (MQTT)
- [ ] Static IP assigned to server (recommended)

## ESP32 Device Setup

### For Each Device (10 total)

- [ ] Device ID assigned (class01 - class10)
- [ ] WiFi credentials configured
- [ ] MQTT broker IP configured
- [ ] Code uploaded successfully
- [ ] Serial monitor shows connection
- [ ] Device labeled with classroom ID

### Device Testing

- [ ] Device connects to WiFi
- [ ] Device connects to MQTT broker
- [ ] Device receives test message
- [ ] Display shows message correctly
- [ ] Status published to broker
- [ ] Dashboard shows device online

## Dashboard Testing

### Authentication

- [ ] Login page loads
- [ ] Can login with credentials
- [ ] Invalid credentials rejected
- [ ] Logout works correctly
- [ ] Session persists on refresh

### Individual Device Control

- [ ] All 10 classroom cards displayed
- [ ] Can send message to class01
- [ ] Can send message to class02
- [ ] ... (test each device)
- [ ] Brightness slider works
- [ ] Status indicators update

### Broadcast Feature

- [ ] "Send to All" section visible
- [ ] Can broadcast to all devices
- [ ] Confirmation dialog appears
- [ ] All devices receive message
- [ ] Success notification shown

### Real-time Updates

- [ ] Status updates every 5 seconds
- [ ] Online/offline detection works
- [ ] Command history displays
- [ ] History shows last 20 commands
- [ ] Timestamps are accurate

## Production Deployment

### Process Management

- [ ] PM2 installed (`npm install -g pm2`)
- [ ] App started with PM2
- [ ] PM2 configuration saved
- [ ] Auto-start on boot enabled
- [ ] PM2 logs accessible

### System Service (Alternative)

- [ ] Systemd service file created
- [ ] Service enabled
- [ ] Service starts on boot
- [ ] Service status checked

### Monitoring

- [ ] Server logs reviewed
- [ ] MQTT broker logs reviewed
- [ ] No errors in console
- [ ] All devices reporting status
- [ ] Command history populating

## Documentation

### User Documentation

- [ ] Admin credentials shared securely
- [ ] Access URL documented
- [ ] Basic usage guide provided
- [ ] Troubleshooting guide available

### Technical Documentation

- [ ] Server IP/hostname documented
- [ ] MQTT broker details documented
- [ ] Device IDs mapped to classrooms
- [ ] Network topology documented
- [ ] Backup procedures documented

## Backup & Recovery

### Configuration Backup

- [ ] `.env` file backed up
- [ ] `config.js` backed up
- [ ] ESP32 code saved
- [ ] Device ID mapping saved

### Recovery Plan

- [ ] Restore procedure documented
- [ ] Contact information for support
- [ ] Spare ESP32 devices available
- [ ] Backup MQTT broker configured (optional)

## Performance Optimization

### Server Performance

- [ ] Response times acceptable (<500ms)
- [ ] CPU usage normal (<50%)
- [ ] Memory usage normal (<500MB)
- [ ] No memory leaks detected

### Network Performance

- [ ] MQTT messages delivered reliably
- [ ] Status updates timely
- [ ] Web dashboard loads quickly
- [ ] No connection drops

## Security Hardening

### Network Security

- [ ] Firewall rules configured
- [ ] Only necessary ports open
- [ ] MQTT broker not exposed to internet
- [ ] Web server not exposed (if local only)

### Application Security

- [ ] Strong credentials set
- [ ] Session timeout configured
- [ ] HTTPS enabled (if public)
- [ ] Regular security updates planned

## Maintenance Plan

### Daily Tasks

- [ ] Check dashboard accessibility
- [ ] Verify all devices online
- [ ] Review error logs

### Weekly Tasks

- [ ] Check server disk space
- [ ] Review command history
- [ ] Test backup devices
- [ ] Clean old log files

### Monthly Tasks

- [ ] Update Node.js packages
- [ ] Review security settings
- [ ] Test disaster recovery
- [ ] Update documentation

## Training

### End Users

- [ ] How to access dashboard
- [ ] How to login
- [ ] How to send individual messages
- [ ] How to broadcast messages
- [ ] How to check device status

### Administrators

- [ ] How to restart server
- [ ] How to view logs
- [ ] How to add new devices
- [ ] How to troubleshoot issues
- [ ] How to perform backups

## Go-Live Checklist

### Final Verification

- [ ] All devices tested end-to-end
- [ ] All users can access system
- [ ] Performance is acceptable
- [ ] Documentation complete
- [ ] Support plan in place

### Communication

- [ ] Users notified of go-live
- [ ] Access details distributed
- [ ] Support contact shared
- [ ] Feedback mechanism established

### Post-Deployment

- [ ] Monitor for first 24 hours
- [ ] Address any issues immediately
- [ ] Collect user feedback
- [ ] Document lessons learned

## Success Criteria

✅ All 10 devices online and responsive
✅ Dashboard accessible from all required locations
✅ Individual device control working
✅ Broadcast functionality working
✅ Status updates accurate and timely
✅ No critical errors in logs
✅ Users successfully trained
✅ Support procedures in place

---

## Emergency Contacts

**Server Administrator:**

- Name: ******\_\_\_\_******
- Phone: ******\_\_\_\_******
- Email: ******\_\_\_\_******

**Network Administrator:**

- Name: ******\_\_\_\_******
- Phone: ******\_\_\_\_******
- Email: ******\_\_\_\_******

**MQTT Broker Location:**

- IP: ******\_\_\_\_******
- Port: 1883

**Web Server Location:**

- IP: ******\_\_\_\_******
- Port: 3000
- URL: http://******\_\_\_\_******:3000

---

## Rollback Plan

If deployment fails:

1. Stop the server

   ```bash
   pm2 stop classroom-display
   # or
   sudo systemctl stop classroom-display
   ```

2. Review logs

   ```bash
   pm2 logs classroom-display
   # or
   sudo journalctl -u classroom-display
   ```

3. Restore configuration

   ```bash
   cp .env.backup .env
   ```

4. Restart server

   ```bash
   pm2 restart classroom-display
   ```

5. Contact support if needed

---

**Deployment Date:** ******\_\_\_******
**Deployed By:** ******\_\_\_******
**Sign-off:** ******\_\_\_******

**Status: [ ] Development [ ] Testing [ ] Production**

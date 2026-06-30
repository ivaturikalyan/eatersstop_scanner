# ✅ AWS Lightsail Deployment Checklist

Use this checklist to track your deployment progress.

---

## 📋 Pre-Deployment

- [ ] AWS Account created
- [ ] Payment method added
- [ ] Domain registered (optional but recommended)
- [ ] WhatsApp Business API credentials ready
- [ ] Project files backed up locally

---

## 🏗️ Infrastructure Setup

### Lightsail Instance
- [ ] Created Ubuntu 22.04 LTS instance
- [ ] Instance name: `eatersstop-server`
- [ ] Plan selected: $5/month minimum
- [ ] Instance is running
- [ ] Can access via browser SSH

### Networking
- [ ] Static IP created
- [ ] Static IP attached to instance
- [ ] Static IP address noted: `___.___.___.___`
- [ ] Firewall rules:
  - [ ] SSH (port 22) - open
  - [ ] HTTP (port 80) - open
  - [ ] HTTPS (port 443) - open

### SSH Access
- [ ] SSH key downloaded
- [ ] SSH key stored securely
- [ ] Can connect via SSH from terminal
- [ ] SSH connection tested

---

## 🛠️ Server Software

### Base System
- [ ] System updated: `sudo apt update && upgrade`
- [ ] Apache 2.4 installed
- [ ] Apache running and enabled
- [ ] Apache default page accessible

### Database
- [ ] MySQL 8.0 installed
- [ ] MySQL running and enabled
- [ ] MySQL secured (`mysql_secure_installation`)
- [ ] Root password set and documented

### PHP
- [ ] PHP 8.x installed
- [ ] PHP version verified: `php -v`
- [ ] Required extensions installed:
  - [ ] php-mysql
  - [ ] php-curl
  - [ ] php-json
  - [ ] php-mbstring
  - [ ] php-xml
  - [ ] php-zip
  - [ ] libapache2-mod-php

### Additional Tools
- [ ] Node.js 18.x installed
- [ ] npm installed
- [ ] Git installed
- [ ] Certbot installed (for SSL)

### Apache Modules
- [ ] mod_rewrite enabled
- [ ] mod_ssl enabled
- [ ] mod_proxy enabled
- [ ] mod_proxy_http enabled

### Security
- [ ] UFW firewall configured
- [ ] UFW enabled
- [ ] SSH access allowed
- [ ] HTTP/HTTPS access allowed

---

## 📦 Application Files

### Backend (API)
- [ ] `/var/www/eatersstop/api` directory created
- [ ] API files uploaded
- [ ] File permissions set: `755`
- [ ] Owner set to www-data: `chown -R www-data:www-data`
- [ ] `.htaccess` file present
- [ ] `schema.sql` file present
- [ ] All PHP files present

### Frontend
- [ ] Local `.env` updated with production API URL
- [ ] Frontend built: `npm run build`
- [ ] `dist` folder generated
- [ ] `/var/www/eatersstop/frontend` directory created
- [ ] Frontend files uploaded
- [ ] File permissions set: `755`
- [ ] Owner set to www-data

---

## 🗄️ Database Setup

- [ ] Database created: `u923569146_eatersstop`
- [ ] Database user created: `eatersstop_user`
- [ ] Strong password set
- [ ] User privileges granted
- [ ] Schema imported successfully
- [ ] Tables verified:
  - [ ] customers
  - [ ] admins
  - [ ] customer_loyalty_events
  - [ ] system_settings

---

## ⚙️ Configuration

### API Configuration
- [ ] `.env` file created in `/var/www/eatersstop/api/`
- [ ] `.env` permissions set to 600
- [ ] Database credentials configured:
  - [ ] DB_HOST
  - [ ] DB_NAME
  - [ ] DB_USER
  - [ ] DB_PASS
- [ ] OTP provider configured
- [ ] WhatsApp credentials configured:
  - [ ] WA_BUSINESS_ID
  - [ ] WA_PHONE_NUMBER_ID
  - [ ] WA_ACCESS_TOKEN
- [ ] App environment set to production
- [ ] Debug mode disabled

### CORS Configuration
- [ ] Allowed origins updated in `config.php`
- [ ] Production domain/IP added
- [ ] Local development URLs removed (or kept for testing)

---

## 🌐 Apache Configuration

### Virtual Hosts
- [ ] API virtual host created: `eatersstop-api.conf`
- [ ] Frontend virtual host created: `eatersstop-frontend.conf`
- [ ] Or combined config: `eatersstop.conf`
- [ ] ServerName configured correctly
- [ ] DocumentRoot set correctly
- [ ] Directory permissions configured
- [ ] Rewrite rules configured for API
- [ ] React Router support configured for frontend

### Activation
- [ ] Default site disabled: `000-default.conf`
- [ ] New sites enabled
- [ ] Apache config tested: `apache2ctl configtest`
- [ ] Apache restarted successfully
- [ ] No errors in Apache logs

---

## 🧪 Testing

### API Tests
- [ ] Root endpoint: `curl http://localhost/api/`
- [ ] Status endpoint: `curl http://localhost/api/status`
- [ ] Setup check: `curl http://localhost/api/setup/check`
- [ ] Database connection verified
- [ ] PHP extensions verified
- [ ] CORS headers present
- [ ] JSON responses correct

### Frontend Tests
- [ ] Homepage loads: `http://YOUR_IP/`
- [ ] Assets load correctly (CSS, JS, images)
- [ ] React app initializes
- [ ] No console errors
- [ ] API calls work from frontend
- [ ] React Router works (navigation)

### External Access
- [ ] Accessible from external network
- [ ] Works on mobile devices
- [ ] Works on different browsers
- [ ] Static IP resolves correctly

---

## 👤 Admin Setup

- [ ] Accessed admin setup: `/admin/setup`
- [ ] First admin account created
- [ ] Admin email recorded
- [ ] Admin password strong and documented
- [ ] Can login to admin panel: `/admin/login`
- [ ] Admin dashboard loads
- [ ] Can view customers list
- [ ] Can view settings

---

## 🔒 SSL/HTTPS (if applicable)

### DNS Configuration
- [ ] Domain A record points to static IP
- [ ] Domain CNAME for www configured
- [ ] DNS propagation verified
- [ ] Domain resolves to server

### SSL Certificate
- [ ] Certbot installed
- [ ] SSL certificate obtained
- [ ] Certificate issued successfully
- [ ] Auto-renewal configured
- [ ] Auto-renewal tested: `certbot renew --dry-run`

### HTTPS Configuration
- [ ] Apache SSL module enabled
- [ ] Virtual hosts configured for port 443
- [ ] HTTP to HTTPS redirect configured
- [ ] Certificate files referenced correctly
- [ ] SSL configuration tested

### Frontend Update
- [ ] `.env` updated with HTTPS URL
- [ ] Frontend rebuilt with HTTPS
- [ ] New build uploaded
- [ ] Mixed content warnings resolved

---

## 📊 Monitoring & Backup

### Logging
- [ ] Apache error log location confirmed
- [ ] Apache access log location confirmed
- [ ] Can read logs: `tail -f /var/log/apache2/...`
- [ ] PHP error logging configured
- [ ] MySQL logs accessible

### Monitoring
- [ ] Server resources checked: `htop` or `top`
- [ ] Disk space checked: `df -h`
- [ ] Memory usage checked: `free -h`
- [ ] Apache status: `systemctl status apache2`
- [ ] MySQL status: `systemctl status mysql`

### Backups
- [ ] Database backup script created
- [ ] Backup directory created: `/home/ubuntu/backups`
- [ ] Manual backup tested
- [ ] Automated backup scheduled (cron)
- [ ] Backup retention policy set
- [ ] Backup restoration tested

---

## 🔐 Security Hardening

### Server Security
- [ ] Root login disabled
- [ ] Password authentication disabled (if using keys)
- [ ] Fail2ban installed (optional)
- [ ] Server timezone set correctly

### Database Security
- [ ] Root remote access disabled
- [ ] Anonymous users removed
- [ ] Test database removed
- [ ] Strong passwords used
- [ ] Limited user privileges

### Application Security
- [ ] `.env` files not web-accessible
- [ ] `secrets.php` not committed to git
- [ ] Sensitive data not in logs
- [ ] Error messages don't expose system info
- [ ] PHP expose_php disabled
- [ ] Apache ServerTokens set to Prod
- [ ] File upload limits configured

---

## 📱 Application Testing

### Customer Flow
- [ ] QR code display works
- [ ] OTP request works
- [ ] OTP delivery confirmed (WhatsApp)
- [ ] OTP verification works
- [ ] Customer registration works
- [ ] Social media follow tracking works
- [ ] Bill submission works
- [ ] Success page displays
- [ ] Customer data saved correctly

### Admin Flow
- [ ] Admin login works
- [ ] Dashboard loads correctly
- [ ] Customer list displays
- [ ] Search/filter works
- [ ] Birthday list displays
- [ ] Top referrals display
- [ ] Branch/waiter management works
- [ ] Reward settings work
- [ ] Discount redemption works
- [ ] Financial year setting works

---

## 📝 Documentation

- [ ] Deployment notes documented
- [ ] Credentials stored securely (password manager)
- [ ] Server details documented:
  - [ ] Static IP address
  - [ ] Instance ID
  - [ ] SSH key location
  - [ ] Database credentials
  - [ ] Admin credentials
- [ ] Recovery procedures documented
- [ ] Troubleshooting guide created
- [ ] Team members notified
- [ ] Handover documentation prepared

---

## 🎉 Go Live

- [ ] All tests passed
- [ ] Stakeholders notified
- [ ] DNS updated (if using domain)
- [ ] Old system migrated (if applicable)
- [ ] Users can access application
- [ ] Monitoring dashboard active
- [ ] Support team ready
- [ ] Launch announcement sent

---

## 🔄 Post-Deployment

### Week 1
- [ ] Monitor logs daily
- [ ] Check error rates
- [ ] Verify backups running
- [ ] User feedback collected
- [ ] Performance metrics reviewed

### Month 1
- [ ] Security updates applied
- [ ] Backup restoration tested
- [ ] SSL certificate renewal checked
- [ ] Performance optimizations applied
- [ ] Usage analytics reviewed

---

## 📞 Important Contacts

| Role | Name | Contact |
|------|------|---------|
| AWS Support | | |
| Domain Registrar | | |
| WhatsApp Business Support | | |
| Developer | | |
| System Admin | | |

---

## 🔗 Quick Links

- AWS Lightsail Console: https://lightsail.aws.amazon.com/
- Server IP: `http://___.___.___.___ `
- Frontend: `http://YOUR_DOMAIN/`
- Admin Panel: `http://YOUR_DOMAIN/admin/login`
- API Status: `http://YOUR_DOMAIN/api/status`

---

**Deployment Date:** ___/___/______

**Deployed By:** _________________

**Status:** ⬜ Planning  ⬜ In Progress  ⬜ Testing  ⬜ Complete

---

**Notes:**
```
Add any deployment-specific notes, issues encountered, or special configurations here.
```

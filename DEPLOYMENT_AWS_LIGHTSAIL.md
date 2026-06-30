# 🚀 AWS Lightsail Ubuntu Deployment Guide

Complete step-by-step guide to deploy EatersStop on AWS Lightsail with Ubuntu Linux.

---

## 📋 Prerequisites

- AWS Account with Lightsail access
- Domain name (optional, but recommended)
- SSH client (PuTTY for Windows or terminal)
- This project files

---

## 🏗️ Part 1: Create Lightsail Instance

### Step 1: Create Instance

1. Go to [AWS Lightsail Console](https://lightsail.aws.amazon.com/)
2. Click **"Create instance"**
3. Select:
   - **Platform**: Linux/Unix
   - **Blueprint**: OS Only → **Ubuntu 22.04 LTS**
   - **Instance Plan**: 
     - Recommended: **$5/month** (1 GB RAM, 1 vCPU, 40 GB SSD)
     - Minimum: **$3.50/month** (512 MB RAM)
4. Name your instance: `eatersstop-server`
5. Click **"Create instance"**
6. Wait 2-3 minutes for instance to start

### Step 2: Configure Networking

1. Go to your instance → **Networking** tab
2. Under **Firewall**, add rules:
   - HTTP (port 80) - Already open
   - HTTPS (port 443) - Already open
   - Custom TCP (port 8000) - For testing PHP (optional, temporary)

### Step 3: Get Static IP (Recommended)

1. Go to **Networking** tab
2. Click **"Create static IP"**
3. Attach to your instance
4. Name it: `eatersstop-static-ip`
5. Note the IP address (e.g., 13.234.56.78)

---

## 💻 Part 2: Connect to Server

### Option A: Using Lightsail Browser Console

1. Click **"Connect using SSH"** in Lightsail console
2. Browser-based terminal opens

### Option B: Using SSH Key (Recommended)

1. Download SSH key from Lightsail
2. Connect from your terminal:
   ```bash
   ssh -i /path/to/LightsailKey.pem ubuntu@YOUR_STATIC_IP
   ```

For Windows (PowerShell):
```powershell
ssh -i C:\Users\YourUser\Downloads\LightsailKey.pem ubuntu@YOUR_STATIC_IP
```

---

## 🛠️ Part 3: Server Setup

### Step 1: Update System

```bash
sudo apt update && sudo apt upgrade -y
```

### Step 2: Install LAMP Stack

#### Install Apache
```bash
sudo apt install apache2 -y
sudo systemctl start apache2
sudo systemctl enable apache2
```

Test: Open `http://YOUR_STATIC_IP` in browser (should see Apache default page)

#### Install MySQL
```bash
sudo apt install mysql-server -y
sudo systemctl start mysql
sudo systemctl enable mysql

# Secure MySQL installation
sudo mysql_secure_installation
```

**MySQL Setup Prompts:**
- Validate password plugin: **Y**
- Password strength: **2** (strong)
- Set root password: **Choose a strong password**
- Remove anonymous users: **Y**
- Disallow root login remotely: **Y**
- Remove test database: **Y**
- Reload privilege tables: **Y**

#### Install PHP 8.x
```bash
sudo apt install php php-mysql php-curl php-json php-mbstring php-xml php-zip libapache2-mod-php -y

# Verify installation
php -v
```

### Step 3: Install Additional Tools

```bash
# Git (for cloning repository)
sudo apt install git -y

# Node.js and npm (for building React frontend)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Verify
node -v
npm -v

# Install PM2 (for running Node.js processes, optional)
sudo npm install -g pm2
```

---

## 📦 Part 4: Deploy Backend (PHP API)

### Step 1: Create Project Directory

```bash
# Create directory
sudo mkdir -p /var/www/eatersstop
sudo chown -R ubuntu:ubuntu /var/www/eatersstop
cd /var/www/eatersstop
```

### Step 2: Upload API Files

**Option A: Using Git (Recommended)**
```bash
cd /var/www/eatersstop
git clone YOUR_REPOSITORY_URL .
# Or if files are in a subfolder:
# git clone YOUR_REPOSITORY_URL temp
# mv temp/api ./api
# rm -rf temp
```

**Option B: Using SCP (from your local machine)**
```powershell
# From Windows PowerShell (your local machine)
scp -i C:\Users\YourUser\Downloads\LightsailKey.pem -r "C:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan\api" ubuntu@YOUR_STATIC_IP:/home/ubuntu/

# Then on server, move files:
sudo mv /home/ubuntu/api /var/www/eatersstop/
sudo chown -R www-data:www-data /var/www/eatersstop/api
```

**Option C: Using FileZilla/WinSCP**
1. Download FileZilla or WinSCP
2. Connect using your SSH key
3. Upload the entire `api` folder to `/var/www/eatersstop/`

### Step 3: Set Permissions

```bash
sudo chown -R www-data:www-data /var/www/eatersstop/api
sudo chmod -R 755 /var/www/eatersstop/api
sudo chmod 600 /var/www/eatersstop/api/.env
```

### Step 4: Configure Apache for API

Create Apache configuration:
```bash
sudo nano /etc/apache2/sites-available/eatersstop-api.conf
```

Paste this configuration:
```apache
<VirtualHost *:80>
    ServerName YOUR_DOMAIN_OR_IP
    ServerAlias www.YOUR_DOMAIN_OR_IP
    
    DocumentRoot /var/www/eatersstop/api
    
    <Directory /var/www/eatersstop/api>
        Options Indexes FollowSymLinks
        AllowOverride All
        Require all granted
        
        # Enable mod_rewrite
        RewriteEngine On
        RewriteBase /api/
        
        # Route everything through index.php
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule ^(.*)$ index.php [QSA,L]
    </Directory>
    
    ErrorLog ${APACHE_LOG_DIR}/eatersstop-api-error.log
    CustomLog ${APACHE_LOG_DIR}/eatersstop-api-access.log combined
</VirtualHost>
```

**If using subdirectory** (e.g., `yourdomain.com/api`):
```apache
Alias /api /var/www/eatersstop/api

<Directory /var/www/eatersstop/api>
    Options Indexes FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>
```

Enable site and modules:
```bash
sudo a2enmod rewrite
sudo a2ensite eatersstop-api.conf
sudo systemctl restart apache2
```

### Step 5: Configure Database

```bash
# Login to MySQL
sudo mysql -u root -p

# Create database and user
CREATE DATABASE u923569146_eatersstop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'eatersstop_user'@'localhost' IDENTIFIED BY 'YOUR_STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON u923569146_eatersstop.* TO 'eatersstop_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Import schema
mysql -u eatersstop_user -p u923569146_eatersstop < /var/www/eatersstop/api/schema.sql
```

### Step 6: Configure Environment Variables

```bash
cd /var/www/eatersstop/api
nano .env
```

Update with production values:
```env
# Database
DB_HOST=localhost
DB_NAME=u923569146_eatersstop
DB_USER=eatersstop_user
DB_PASS=YOUR_STRONG_PASSWORD

# OTP Provider
OTP_PROVIDER=whatsapp

# WhatsApp API (use your actual credentials)
WA_BUSINESS_ID=1206983211519756
WA_PHONE_NUMBER_ID=1159157677284491
WA_ACCESS_TOKEN=YOUR_WHATSAPP_TOKEN
WA_API_VERSION=v20.0
WA_DEFAULT_COUNTRY_CODE=91
WA_OTP_TEMPLATE_NAME=eatersstop_otp
WA_OTP_TEMPLATE_LANG=en_US

# App Settings
APP_ENV=production
APP_TIMEZONE=Asia/Kolkata
DEBUG_MODE=false
```

Save and secure:
```bash
sudo chmod 600 /var/www/eatersstop/api/.env
```

### Step 7: Test API

```bash
# Test from server
curl http://localhost/api/
curl http://localhost/api/status

# Test from browser
http://YOUR_STATIC_IP/api/
http://YOUR_STATIC_IP/api/status
```

---

## 🎨 Part 5: Deploy Frontend (React)

### Step 1: Build React App Locally

On your **local Windows machine**:

```powershell
# Navigate to project directory
cd "C:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan"

# Update .env to point to production API
# Edit .env file:
```

Edit `.env`:
```env
VITE_API_URL=http://YOUR_STATIC_IP/api
# Or if you have a domain:
# VITE_API_URL=https://yourdomain.com/api

VITE_INSTAGRAM_URL=https://www.instagram.com/eaters_stop_vizag?igsh=MWdwMDE3eXFuY21kdg%3D%3D
VITE_FACEBOOK_URL=https://www.facebook.com/eatersstopvizag?mibextid=ZbWKwL
```

Build the app:
```powershell
npm install
npm run build
```

This creates a `dist` folder with production files.

### Step 2: Upload Frontend to Server

**Option A: Using SCP**
```powershell
# From Windows PowerShell
scp -i C:\Users\YourUser\Downloads\LightsailKey.pem -r "C:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan\dist" ubuntu@YOUR_STATIC_IP:/home/ubuntu/
```

**Option B: Using FileZilla/WinSCP**
- Upload the entire `dist` folder

### Step 3: Deploy Frontend on Server

```bash
# On server
sudo mkdir -p /var/www/eatersstop/frontend
sudo mv /home/ubuntu/dist/* /var/www/eatersstop/frontend/
sudo chown -R www-data:www-data /var/www/eatersstop/frontend
sudo chmod -R 755 /var/www/eatersstop/frontend
```

### Step 4: Configure Apache for Frontend

```bash
sudo nano /etc/apache2/sites-available/eatersstop-frontend.conf
```

Paste:
```apache
<VirtualHost *:80>
    ServerName YOUR_DOMAIN_OR_IP
    
    DocumentRoot /var/www/eatersstop/frontend
    
    <Directory /var/www/eatersstop/frontend>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        # React Router support
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /index.html [L]
    </Directory>
    
    # API proxy (if needed)
    ProxyPreserveHost On
    ProxyPass /api http://localhost/api
    ProxyPassReverse /api http://localhost/api
    
    ErrorLog ${APACHE_LOG_DIR}/eatersstop-frontend-error.log
    CustomLog ${APACHE_LOG_DIR}/eatersstop-frontend-access.log combined
</VirtualHost>
```

Enable and restart:
```bash
sudo a2enmod proxy
sudo a2enmod proxy_http
sudo a2dissite 000-default.conf
sudo a2ensite eatersstop-frontend.conf
sudo systemctl restart apache2
```

---

## 🔒 Part 6: Enable SSL (HTTPS) - Recommended

### Using Let's Encrypt (Free SSL)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-apache -y

# Get SSL certificate (replace with your domain)
sudo certbot --apache -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (certbot sets this up automatically)
sudo certbot renew --dry-run
```

### Manual SSL Certificate

If you have your own SSL certificate:

```bash
sudo nano /etc/apache2/sites-available/eatersstop-frontend-ssl.conf
```

Add SSL configuration:
```apache
<VirtualHost *:443>
    ServerName yourdomain.com
    
    SSLEngine on
    SSLCertificateFile /path/to/certificate.crt
    SSLCertificateKeyFile /path/to/private.key
    SSLCertificateChainFile /path/to/ca_bundle.crt
    
    DocumentRoot /var/www/eatersstop/frontend
    
    # ... rest of configuration
</VirtualHost>
```

Enable SSL:
```bash
sudo a2enmod ssl
sudo a2ensite eatersstop-frontend-ssl.conf
sudo systemctl restart apache2
```

---

## 🔧 Part 7: Update CORS in API

Edit API config to allow your domain:

```bash
sudo nano /var/www/eatersstop/api/config.php
```

Update the allowed origins:
```php
$allowed = [
  'https://yourdomain.com',
  'http://yourdomain.com',
  'http://YOUR_STATIC_IP',
  'https://YOUR_STATIC_IP',
  'http://localhost:5173', // Keep for local dev
];
```

---

## 🎯 Part 8: Final Testing

### Test API Endpoints

```bash
# From server
curl http://YOUR_STATIC_IP/api/status
curl http://YOUR_STATIC_IP/api/customers/options

# Test setup check
curl http://YOUR_STATIC_IP/api/setup/check
```

### Test Frontend

Open in browser:
```
http://YOUR_STATIC_IP/
```

You should see the EatersStop landing page.

### Create First Admin

1. Go to: `http://YOUR_STATIC_IP/admin/setup`
2. Create your admin account
3. Login at: `http://YOUR_STATIC_IP/admin/login`

---

## 📊 Part 9: Monitoring & Maintenance

### Check Logs

```bash
# Apache error logs
sudo tail -f /var/log/apache2/eatersstop-api-error.log
sudo tail -f /var/log/apache2/eatersstop-frontend-error.log

# Apache access logs
sudo tail -f /var/log/apache2/eatersstop-api-access.log

# PHP errors
sudo tail -f /var/log/apache2/error.log
```

### Monitor Resources

```bash
# Check disk space
df -h

# Check memory
free -h

# Check Apache status
sudo systemctl status apache2

# Check MySQL status
sudo systemctl status mysql
```

### Backup Database

```bash
# Create backup
mysqldump -u eatersstop_user -p u923569146_eatersstop > backup_$(date +%Y%m%d).sql

# Restore backup
mysql -u eatersstop_user -p u923569146_eatersstop < backup_20260630.sql
```

### Auto Backup Script

```bash
# Create backup script
sudo nano /usr/local/bin/backup-eatersstop.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/home/ubuntu/backups"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Backup database
mysqldump -u eatersstop_user -pYOUR_PASSWORD u923569146_eatersstop > $BACKUP_DIR/db_$DATE.sql

# Backup files
tar -czf $BACKUP_DIR/files_$DATE.tar.gz /var/www/eatersstop

# Keep only last 7 days
find $BACKUP_DIR -name "*.sql" -mtime +7 -delete
find $BACKUP_DIR -name "*.tar.gz" -mtime +7 -delete
```

Make executable and schedule:
```bash
sudo chmod +x /usr/local/bin/backup-eatersstop.sh

# Add to crontab (daily at 2 AM)
crontab -e
# Add this line:
0 2 * * * /usr/local/bin/backup-eatersstop.sh
```

---

## 🔐 Part 10: Security Hardening

### Configure Firewall

```bash
# Enable UFW
sudo ufw allow OpenSSH
sudo ufw allow 'Apache Full'
sudo ufw enable
sudo ufw status
```

### Secure MySQL

```bash
sudo mysql -u root -p
```

```sql
-- Remove remote root access
DELETE FROM mysql.user WHERE User='root' AND Host NOT IN ('localhost', '127.0.0.1', '::1');

-- Disable FILE privilege
REVOKE FILE ON *.* FROM 'eatersstop_user'@'localhost';

FLUSH PRIVILEGES;
EXIT;
```

### Secure PHP

```bash
sudo nano /etc/php/8.1/apache2/php.ini
```

Update:
```ini
expose_php = Off
display_errors = Off
log_errors = On
error_log = /var/log/php/error.log
upload_max_filesize = 5M
post_max_size = 5M
max_execution_time = 30
```

Create log directory:
```bash
sudo mkdir -p /var/log/php
sudo chown www-data:www-data /var/log/php
sudo systemctl restart apache2
```

### Hide Apache Version

```bash
sudo nano /etc/apache2/conf-available/security.conf
```

Update:
```apache
ServerTokens Prod
ServerSignature Off
```

Apply:
```bash
sudo systemctl restart apache2
```

---

## 🌐 Part 11: Domain Setup (Optional)

### If You Have a Domain

1. **Point Domain to Lightsail IP**:
   - Go to your domain registrar (GoDaddy, Namecheap, etc.)
   - Add DNS A record:
     - Type: A
     - Name: @ (or leave blank)
     - Value: YOUR_STATIC_IP
     - TTL: 3600
   - Add CNAME for www:
     - Type: CNAME
     - Name: www
     - Value: yourdomain.com

2. **Update Apache Config**:
   ```bash
   sudo nano /etc/apache2/sites-available/eatersstop-frontend.conf
   ```
   
   Change:
   ```apache
   ServerName yourdomain.com
   ServerAlias www.yourdomain.com
   ```

3. **Update Frontend .env** and rebuild:
   ```env
   VITE_API_URL=https://yourdomain.com/api
   ```

4. **Get SSL Certificate**:
   ```bash
   sudo certbot --apache -d yourdomain.com -d www.yourdomain.com
   ```

---

## ✅ Deployment Checklist

- [ ] Lightsail instance created (Ubuntu 22.04)
- [ ] Static IP attached
- [ ] SSH access working
- [ ] Apache installed and running
- [ ] MySQL installed and secured
- [ ] PHP 8.x installed with required extensions
- [ ] API files uploaded to `/var/www/eatersstop/api`
- [ ] Database created and schema imported
- [ ] API `.env` configured with production values
- [ ] Apache configured for API
- [ ] API endpoints tested and working
- [ ] Frontend built with production API URL
- [ ] Frontend files uploaded to `/var/www/eatersstop/frontend`
- [ ] Apache configured for frontend (with React Router support)
- [ ] CORS configured in API
- [ ] SSL certificate installed (if using domain)
- [ ] First admin account created
- [ ] Firewall configured
- [ ] Backup script set up
- [ ] Security hardening applied
- [ ] Monitoring configured

---

## 🆘 Troubleshooting

### API Returns 500 Error

```bash
# Check PHP errors
sudo tail -f /var/log/apache2/error.log

# Check permissions
ls -la /var/www/eatersstop/api/

# Verify database connection
php -r "require '/var/www/eatersstop/api/config.php'; var_dump(db());"
```

### Frontend Shows Blank Page

```bash
# Check if files exist
ls -la /var/www/eatersstop/frontend/

# Check Apache error log
sudo tail -f /var/log/apache2/eatersstop-frontend-error.log

# Verify API URL in built files
grep -r "VITE_API_URL" /var/www/eatersstop/frontend/assets/
```

### Database Connection Failed

```bash
# Test MySQL connection
mysql -u eatersstop_user -p u923569146_eatersstop

# Check MySQL is running
sudo systemctl status mysql

# Check MySQL logs
sudo tail -f /var/log/mysql/error.log
```

### Apache Won't Start

```bash
# Check configuration syntax
sudo apache2ctl configtest

# Check error log
sudo tail -f /var/log/apache2/error.log

# Verify ports
sudo netstat -tlnp | grep :80
```

---

## 📞 Support

For issues:
1. Check logs first
2. Verify all configuration files
3. Test API endpoints individually
4. Check firewall and security groups

---

**Deployment Guide Version**: 1.0.0  
**Last Updated**: June 30, 2026  
**Tested On**: Ubuntu 22.04 LTS, Apache 2.4, PHP 8.1, MySQL 8.0

# ⚡ Quick Deploy Guide - AWS Lightsail

Fast track deployment guide for EatersStop on AWS Lightsail Ubuntu.

---

## 🎯 Prerequisites (5 minutes)

1. **Create Lightsail Instance**
   - Go to: https://lightsail.aws.amazon.com/
   - Click: Create instance
   - Select: Ubuntu 22.04 LTS
   - Plan: $5/month (1GB RAM)
   - Name: `eatersstop-server`
   - Create instance

2. **Get Static IP**
   - Networking tab → Create static IP
   - Attach to your instance
   - Note the IP: `___.___.___.___`

3. **Download SSH Key**
   - Account → SSH keys → Download
   - Save as: `LightsailKey.pem`

---

## 💻 Step 1: Connect to Server (2 minutes)

### Windows (PowerShell)
```powershell
ssh -i C:\Users\YourUser\Downloads\LightsailKey.pem ubuntu@YOUR_STATIC_IP
```

### Or use Browser SSH
Click "Connect using SSH" in Lightsail console

---

## 🛠️ Step 2: Setup Server (10 minutes)

Run these commands on the server:

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Apache
sudo apt install apache2 -y

# Install MySQL
sudo apt install mysql-server -y

# Install PHP 8.x
sudo apt install php php-mysql php-curl php-json php-mbstring php-xml php-zip libapache2-mod-php -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install Git
sudo apt install git -y

# Enable Apache modules
sudo a2enmod rewrite ssl proxy proxy_http

# Create project directory
sudo mkdir -p /var/www/eatersstop
sudo chown -R ubuntu:ubuntu /var/www/eatersstop

# Configure firewall
sudo ufw allow OpenSSH
sudo ufw allow 'Apache Full'
sudo ufw --force enable

# Secure MySQL
sudo mysql_secure_installation
```

**MySQL Secure Installation:**
- Validate password: **Y**
- Password strength: **2**
- Set root password: **[choose strong password]**
- Remove anonymous users: **Y**
- Disallow root remote: **Y**
- Remove test database: **Y**
- Reload privileges: **Y**

---

## 📦 Step 3: Upload Files (5 minutes)

### From Your Windows Machine

**Build Frontend:**
```powershell
cd "C:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan"

# Edit .env - change API URL to your server IP
# VITE_API_URL=http://YOUR_STATIC_IP/api

npm run build
```

**Upload Files:**
```powershell
# Upload API
scp -i C:\Users\YourUser\Downloads\LightsailKey.pem -r "C:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan\api" ubuntu@YOUR_STATIC_IP:/home/ubuntu/

# Upload Frontend
scp -i C:\Users\YourUser\Downloads\LightsailKey.pem -r "C:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan\dist" ubuntu@YOUR_STATIC_IP:/home/ubuntu/
```

---

## 🗄️ Step 4: Setup Database (5 minutes)

On the server:

```bash
# Login to MySQL
sudo mysql -u root -p

# Run these SQL commands:
CREATE DATABASE u923569146_eatersstop CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'eatersstop_user'@'localhost' IDENTIFIED BY 'StrongPassword123!';
GRANT ALL PRIVILEGES ON u923569146_eatersstop.* TO 'eatersstop_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Move API files
sudo mv /home/ubuntu/api /var/www/eatersstop/
sudo chown -R www-data:www-data /var/www/eatersstop/api

# Import schema
mysql -u eatersstop_user -p u923569146_eatersstop < /var/www/eatersstop/api/schema.sql

# Create .env file
sudo nano /var/www/eatersstop/api/.env
```

**Paste this in .env:**
```env
DB_HOST=localhost
DB_NAME=u923569146_eatersstop
DB_USER=eatersstop_user
DB_PASS=StrongPassword123!

OTP_PROVIDER=whatsapp
WA_BUSINESS_ID=1206983211519756
WA_PHONE_NUMBER_ID=1159157677284491
WA_ACCESS_TOKEN=EAA9X3SAXKRkBR2ZBHDUlyDFS4JWcETfXfmI9yj7OUgsO2inCuRMHnxVfHqpJm2LgapZCot7xQemVUaUXWwMywie8UP58rtGgVZCYxKWA8Ft29ZCMZAZCIszZCrTV5sH2zyZBIW8iG1cjqZAH2jbujEw3UY9cwwKdaJHhjSWICAW2zaQIiIlF3PRn58IHQl1HwBwZDZD

WA_API_VERSION=v20.0
WA_DEFAULT_COUNTRY_CODE=91
WA_OTP_TEMPLATE_NAME=eatersstop_otp
WA_OTP_TEMPLATE_LANG=en_US

APP_ENV=production
APP_TIMEZONE=Asia/Kolkata
DEBUG_MODE=false
```

Save (Ctrl+X, Y, Enter) and secure:
```bash
sudo chmod 600 /var/www/eatersstop/api/.env
```

---

## 🌐 Step 5: Configure Apache (5 minutes)

```bash
# Create API config
sudo nano /etc/apache2/sites-available/eatersstop.conf
```

**Paste this:**
```apache
<VirtualHost *:80>
    ServerName YOUR_STATIC_IP
    
    DocumentRoot /var/www/eatersstop/frontend
    
    # Frontend
    <Directory /var/www/eatersstop/frontend>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        RewriteEngine On
        RewriteBase /
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteCond %{REQUEST_URI} !^/api
        RewriteRule . /index.html [L]
    </Directory>
    
    # API
    Alias /api /var/www/eatersstop/api
    
    <Directory /var/www/eatersstop/api>
        Options -Indexes +FollowSymLinks
        AllowOverride All
        Require all granted
        
        RewriteEngine On
        RewriteBase /api/
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule ^(.*)$ index.php [QSA,L]
    </Directory>
    
    ErrorLog ${APACHE_LOG_DIR}/eatersstop-error.log
    CustomLog ${APACHE_LOG_DIR}/eatersstop-access.log combined
</VirtualHost>
```

Save and activate:
```bash
# Move frontend files
sudo mv /home/ubuntu/dist /var/www/eatersstop/frontend
sudo chown -R www-data:www-data /var/www/eatersstop

# Enable site
sudo a2dissite 000-default.conf
sudo a2ensite eatersstop.conf

# Test configuration
sudo apache2ctl configtest

# Restart Apache
sudo systemctl restart apache2
```

---

## ✅ Step 6: Test (2 minutes)

```bash
# Test API
curl http://localhost/api/status

# Test from browser
http://YOUR_STATIC_IP/
http://YOUR_STATIC_IP/api/status
```

**Create Admin Account:**
1. Go to: `http://YOUR_STATIC_IP/admin/setup`
2. Create your admin account
3. Login at: `http://YOUR_STATIC_IP/admin/login`

---

## 🔒 Step 7: Enable HTTPS (Optional, 5 minutes)

### If You Have a Domain

```bash
# Install Certbot
sudo apt install certbot python3-certbot-apache -y

# Get SSL certificate
sudo certbot --apache -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is configured automatically
```

### Update DNS

At your domain registrar:
- Add A record: `@` → `YOUR_STATIC_IP`
- Add CNAME: `www` → `yourdomain.com`

Update .env and rebuild frontend:
```env
VITE_API_URL=https://yourdomain.com/api
```

---

## 🎉 Done!

Your application is now live at:
- **Frontend:** `http://YOUR_STATIC_IP/`
- **API:** `http://YOUR_STATIC_IP/api/`
- **Admin:** `http://YOUR_STATIC_IP/admin/login`

---

## 📊 Monitoring

```bash
# Check logs
sudo tail -f /var/log/apache2/eatersstop-error.log

# Check Apache status
sudo systemctl status apache2

# Check MySQL status
sudo systemctl status mysql

# Check disk space
df -h

# Check memory
free -h
```

---

## 🔄 Updates

To update your application:

```bash
# Backup database
mysqldump -u eatersstop_user -p u923569146_eatersstop > backup.sql

# Update files (upload new version)
# Then:
sudo chown -R www-data:www-data /var/www/eatersstop
sudo systemctl restart apache2
```

---

## 🆘 Common Issues

### API Returns 500
```bash
sudo tail -f /var/log/apache2/error.log
```

### Database Connection Failed
```bash
# Test connection
mysql -u eatersstop_user -p u923569146_eatersstop
```

### Frontend Not Loading
```bash
# Check files exist
ls -la /var/www/eatersstop/frontend/
```

### Apache Won't Start
```bash
sudo apache2ctl configtest
sudo systemctl status apache2
```

---

## 💰 Estimated Costs

- **Lightsail Instance:** $5/month
- **Static IP:** Free (while attached)
- **SSL Certificate:** Free (Let's Encrypt)
- **Bandwidth:** 2 TB included

**Total:** $5/month + bandwidth overages (if any)

---

## 📞 Need Help?

1. Check logs: `sudo tail -f /var/log/apache2/error.log`
2. Test API: `curl http://localhost/api/status`
3. Verify permissions: `ls -la /var/www/eatersstop/`
4. Review full guide: `DEPLOYMENT_AWS_LIGHTSAIL.md`

---

**Total Deployment Time:** ~30-40 minutes

**Last Updated:** June 30, 2026

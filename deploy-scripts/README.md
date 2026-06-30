# 🚀 Deployment Scripts

Automated scripts to simplify AWS Lightsail deployment.

## 📋 Scripts Overview

1. **setup-server.sh** - Install LAMP stack and dependencies
2. **setup-database.sh** - Create database and import schema
3. **configure-apache.sh** - Configure Apache virtual hosts
4. **deploy.sh** - Complete deployment automation

## 🎯 Quick Start

### On Your Lightsail Server

```bash
# 1. Upload scripts to server
scp -i your-key.pem -r deploy-scripts ubuntu@YOUR_IP:/home/ubuntu/

# 2. Connect to server
ssh -i your-key.pem ubuntu@YOUR_IP

# 3. Make scripts executable
cd /home/ubuntu/deploy-scripts
chmod +x *.sh

# 4. Run setup script
./setup-server.sh

# 5. Secure MySQL
sudo mysql_secure_installation

# 6. Upload your API files to /var/www/eatersstop/api

# 7. Setup database
./setup-database.sh

# 8. Configure Apache
./configure-apache.sh
```

## 📝 Script Details

### 1. setup-server.sh

Installs all required software:
- Apache 2.4
- MySQL 8.0
- PHP 8.x with extensions
- Node.js 18.x
- Git
- Configures firewall

**Usage:**
```bash
./setup-server.sh
```

**Time:** ~5-10 minutes

### 2. setup-database.sh

Sets up the database:
- Creates database and user
- Imports schema
- Creates .env file
- Sets permissions

**Usage:**
```bash
./setup-database.sh
```

**Prompts for:**
- Database name
- Database user
- Database password
- MySQL root password

**Time:** ~1 minute

### 3. configure-apache.sh

Configures Apache:
- Creates virtual hosts for API
- Creates virtual hosts for Frontend
- Enables required modules
- Restarts Apache

**Usage:**
```bash
./configure-apache.sh
```

**Prompts for:**
- Server domain or IP

**Time:** ~1 minute

## 🔧 Manual Steps Required

After running the scripts:

1. **Upload Files:**
   ```bash
   # API
   scp -i key.pem -r api ubuntu@YOUR_IP:/home/ubuntu/
   sudo mv /home/ubuntu/api /var/www/eatersstop/
   
   # Frontend (built dist folder)
   scp -i key.pem -r dist ubuntu@YOUR_IP:/home/ubuntu/
   sudo mv /home/ubuntu/dist /var/www/eatersstop/frontend
   ```

2. **Set Permissions:**
   ```bash
   sudo chown -R www-data:www-data /var/www/eatersstop
   sudo chmod -R 755 /var/www/eatersstop
   sudo chmod 600 /var/www/eatersstop/api/.env
   ```

3. **Update API .env:**
   ```bash
   sudo nano /var/www/eatersstop/api/.env
   # Add WhatsApp credentials
   ```

4. **Test:**
   ```bash
   curl http://localhost/api/status
   ```

## 🆘 Troubleshooting

### Script Permission Denied

```bash
chmod +x *.sh
```

### MySQL Root Password Unknown

```bash
sudo mysql
ALTER USER 'root'@'localhost' IDENTIFIED WITH mysql_native_password BY 'new_password';
FLUSH PRIVILEGES;
EXIT;
```

### Apache Configuration Error

```bash
sudo apache2ctl configtest
sudo tail -f /var/log/apache2/error.log
```

### Database Import Failed

```bash
# Check schema file exists
ls -l /var/www/eatersstop/api/schema.sql

# Manual import
mysql -u eatersstop_user -p u923569146_eatersstop < /var/www/eatersstop/api/schema.sql
```

## 📚 Full Documentation

See `DEPLOYMENT_AWS_LIGHTSAIL.md` for complete step-by-step guide.

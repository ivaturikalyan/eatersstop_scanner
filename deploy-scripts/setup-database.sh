#!/bin/bash

# EatersStop Database Setup Script
# Run this after uploading the API files

set -e

echo "================================"
echo "EatersStop Database Setup"
echo "================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Get database credentials
echo "Enter database details:"
read -p "Database name [u923569146_eatersstop]: " DB_NAME
DB_NAME=${DB_NAME:-u923569146_eatersstop}

read -p "Database user [eatersstop_user]: " DB_USER
DB_USER=${DB_USER:-eatersstop_user}

read -sp "Database password: " DB_PASS
echo ""

read -sp "MySQL root password: " MYSQL_ROOT_PASS
echo ""

echo ""
echo -e "${GREEN}Creating database and user...${NC}"

# Create database and user
mysql -u root -p"$MYSQL_ROOT_PASS" <<EOF
CREATE DATABASE IF NOT EXISTS $DB_NAME CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '$DB_USER'@'localhost' IDENTIFIED BY '$DB_PASS';
GRANT ALL PRIVILEGES ON $DB_NAME.* TO '$DB_USER'@'localhost';
FLUSH PRIVILEGES;
EOF

echo -e "${GREEN}✓ Database created${NC}"

echo ""
echo -e "${GREEN}Importing schema...${NC}"

# Check if schema file exists
if [ -f "/var/www/eatersstop/api/schema.sql" ]; then
    mysql -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" < /var/www/eatersstop/api/schema.sql
    echo -e "${GREEN}✓ Schema imported successfully${NC}"
else
    echo -e "${YELLOW}⚠ Warning: schema.sql not found at /var/www/eatersstop/api/schema.sql${NC}"
    echo "Please import it manually"
fi

echo ""
echo -e "${GREEN}Creating .env file...${NC}"

# Create .env file
cat > /var/www/eatersstop/api/.env <<EOF
# Database Configuration
DB_HOST=localhost
DB_NAME=$DB_NAME
DB_USER=$DB_USER
DB_PASS=$DB_PASS

# OTP Provider
OTP_PROVIDER=whatsapp

# WhatsApp API Credentials
WA_BUSINESS_ID=1206983211519756
WA_PHONE_NUMBER_ID=1159157677284491
WA_ACCESS_TOKEN=YOUR_WHATSAPP_TOKEN_HERE
WA_API_VERSION=v20.0
WA_DEFAULT_COUNTRY_CODE=91
WA_OTP_TEMPLATE_NAME=eatersstop_otp
WA_OTP_TEMPLATE_LANG=en_US

# Application Settings
APP_ENV=production
APP_TIMEZONE=Asia/Kolkata
DEBUG_MODE=false
EOF

# Secure the .env file
sudo chmod 600 /var/www/eatersstop/api/.env
sudo chown www-data:www-data /var/www/eatersstop/api/.env

echo -e "${GREEN}✓ .env file created${NC}"

echo ""
echo "================================"
echo -e "${GREEN}✓ Database setup complete!${NC}"
echo "================================"
echo ""
echo -e "${YELLOW}Important:${NC}"
echo "1. Update WhatsApp credentials in /var/www/eatersstop/api/.env"
echo "2. Test database connection"
echo ""
echo "Database credentials:"
echo "  Name: $DB_NAME"
echo "  User: $DB_USER"
echo "  Host: localhost"

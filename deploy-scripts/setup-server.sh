#!/bin/bash

# EatersStop Server Setup Script for Ubuntu
# Run this script on your fresh Ubuntu Lightsail instance

set -e  # Exit on any error

echo "================================"
echo "EatersStop Server Setup"
echo "================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo -e "${RED}This script should not be run as root${NC}" 
   echo "Run as: ./setup-server.sh"
   exit 1
fi

echo -e "${GREEN}Step 1: Updating system...${NC}"
sudo apt update && sudo apt upgrade -y

echo ""
echo -e "${GREEN}Step 2: Installing Apache...${NC}"
sudo apt install apache2 -y
sudo systemctl start apache2
sudo systemctl enable apache2

echo ""
echo -e "${GREEN}Step 3: Installing MySQL...${NC}"
sudo apt install mysql-server -y
sudo systemctl start mysql
sudo systemctl enable mysql

echo ""
echo -e "${YELLOW}Please run mysql_secure_installation after this script${NC}"

echo ""
echo -e "${GREEN}Step 4: Installing PHP 8.x...${NC}"
sudo apt install php php-mysql php-curl php-json php-mbstring php-xml php-zip libapache2-mod-php -y

echo ""
echo -e "${GREEN}Step 5: Installing Node.js 18.x...${NC}"
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

echo ""
echo -e "${GREEN}Step 6: Installing Git...${NC}"
sudo apt install git -y

echo ""
echo -e "${GREEN}Step 7: Creating project directory...${NC}"
sudo mkdir -p /var/www/eatersstop
sudo chown -R ubuntu:ubuntu /var/www/eatersstop

echo ""
echo -e "${GREEN}Step 8: Enabling Apache modules...${NC}"
sudo a2enmod rewrite
sudo a2enmod ssl
sudo a2enmod proxy
sudo a2enmod proxy_http

echo ""
echo -e "${GREEN}Step 9: Configuring firewall...${NC}"
sudo ufw allow OpenSSH
sudo ufw allow 'Apache Full'
sudo ufw --force enable

echo ""
echo "================================"
echo -e "${GREEN}✓ Server setup complete!${NC}"
echo "================================"
echo ""
echo "Installed versions:"
php -v | head -n 1
node -v
npm -v
mysql --version
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Run: sudo mysql_secure_installation"
echo "2. Upload your application files to /var/www/eatersstop/"
echo "3. Configure database and Apache virtual hosts"
echo "4. Run the database setup script"
echo ""
echo "See DEPLOYMENT_AWS_LIGHTSAIL.md for detailed instructions"

#!/bin/bash

# EatersStop Apache Configuration Script

set -e

echo "================================"
echo "EatersStop Apache Configuration"
echo "================================"
echo ""

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Get server details
read -p "Enter your domain or IP [$(curl -s ifconfig.me)]: " SERVER_NAME
SERVER_NAME=${SERVER_NAME:-$(curl -s ifconfig.me)}

echo ""
echo -e "${GREEN}Creating Apache configuration for API...${NC}"

# Create API virtual host
sudo tee /etc/apache2/sites-available/eatersstop-api.conf > /dev/null <<EOF
<VirtualHost *:80>
    ServerName $SERVER_NAME
    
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
    
    ErrorLog \${APACHE_LOG_DIR}/eatersstop-api-error.log
    CustomLog \${APACHE_LOG_DIR}/eatersstop-api-access.log combined
</VirtualHost>
EOF

echo -e "${GREEN}✓ API configuration created${NC}"

echo ""
echo -e "${GREEN}Creating Apache configuration for Frontend...${NC}"

# Create Frontend virtual host
sudo tee /etc/apache2/sites-available/eatersstop-frontend.conf > /dev/null <<EOF
<VirtualHost *:80>
    ServerName $SERVER_NAME
    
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
        RewriteCond %{REQUEST_URI} !^/api
        RewriteRule . /index.html [L]
    </Directory>
    
    ErrorLog \${APACHE_LOG_DIR}/eatersstop-frontend-error.log
    CustomLog \${APACHE_LOG_DIR}/eatersstop-frontend-access.log combined
</VirtualHost>
EOF

echo -e "${GREEN}✓ Frontend configuration created${NC}"

echo ""
echo -e "${GREEN}Enabling sites and restarting Apache...${NC}"

# Disable default site
sudo a2dissite 000-default.conf 2>/dev/null || true

# Enable our sites
sudo a2ensite eatersstop-api.conf
sudo a2ensite eatersstop-frontend.conf

# Test configuration
if sudo apache2ctl configtest; then
    echo -e "${GREEN}✓ Apache configuration is valid${NC}"
    sudo systemctl restart apache2
    echo -e "${GREEN}✓ Apache restarted${NC}"
else
    echo -e "${YELLOW}⚠ Apache configuration has errors${NC}"
    exit 1
fi

echo ""
echo "================================"
echo -e "${GREEN}✓ Apache configuration complete!${NC}"
echo "================================"
echo ""
echo "Your application should now be accessible at:"
echo "  Frontend: http://$SERVER_NAME/"
echo "  API: http://$SERVER_NAME/api/"
echo ""
echo -e "${YELLOW}To enable HTTPS:${NC}"
echo "  sudo apt install certbot python3-certbot-apache -y"
echo "  sudo certbot --apache -d $SERVER_NAME"

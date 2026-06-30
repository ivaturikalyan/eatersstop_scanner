# EatersStop API - PHP Backend

This is the PHP backend API for the EatersStop Scan & Save loyalty program.

## Requirements

- PHP 7.4 or higher
- MySQL 5.7 or higher
- Apache/Nginx with mod_rewrite enabled
- cURL extension enabled
- PDO MySQL extension enabled

## Setup Instructions

### 1. Database Setup

1. Create a MySQL database
2. Import the schema:
   ```bash
   mysql -u your_user -p your_database < schema.sql
   ```
   Or use phpMyAdmin to import `schema.sql`

### 2. Environment Configuration

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and update with your values:
   - Database credentials (DB_HOST, DB_NAME, DB_USER, DB_PASS)
   - WhatsApp API credentials (if using WhatsApp OTP)
   - OTP provider setting

### 3. Configuration Files

The API uses two methods for configuration:

#### Option A: Using .env file (Recommended)
- Edit `api/.env` with your credentials
- The `config.php` file will read from environment variables

#### Option B: Using secrets.php (Legacy)
- Edit `api/secrets.php` with your WhatsApp credentials
- This file uses `putenv()` to set environment variables
- **Never commit this file to version control**

### 4. WhatsApp Business API Setup

To enable WhatsApp OTP delivery:

1. Create a WhatsApp Business Account at https://developers.facebook.com
2. Get your credentials:
   - Business Account ID (`WA_BUSINESS_ID`)
   - Phone Number ID (`WA_PHONE_NUMBER_ID`)
   - Permanent Access Token (`WA_ACCESS_TOKEN`)
3. Create and get approved an authentication template:
   - Template name: `eatersstop_otp`
   - Template body: "Your EatersStop code is {{1}}. Valid for 5 minutes."
   - Add a "Copy code" URL button with parameter {{1}}
4. Update these values in your `.env` file

### 5. File Permissions

Ensure proper permissions:
```bash
chmod 644 .env
chmod 644 config.php
chmod 755 api/
```

## Directory Structure

```
api/
├── .env                    # Environment configuration (DO NOT COMMIT)
├── .env.example           # Environment template
├── .htaccess              # Apache rewrite rules
├── config.php             # Main configuration file
├── secrets.php            # WhatsApp credentials (legacy, DO NOT COMMIT)
├── schema.sql             # Database schema
├── index.php              # API entry point
├── debug.php              # Debug utilities
├── auth/                  # Authentication endpoints
│   ├── login.php
│   ├── logout.php
│   ├── profile.php
│   └── check.php
├── admin/                 # Admin endpoints
│   ├── customers.php
│   ├── birthdays.php
│   ├── top-referrals.php
│   ├── branch-waiters.php
│   ├── reward-settings.php
│   ├── financial-year-setting.php
│   └── redeem.php
├── customers/             # Customer endpoints
│   ├── create.php
│   ├── request_otp.php
│   ├── verify_otp.php
│   ├── follow.php
│   ├── bill.php
│   ├── status.php
│   ├── options.php
│   ├── reward_settings.php
│   └── diagnose_wa.php
└── setup/                 # Initial setup endpoints
    ├── check.php
    └── create.php
```

## API Endpoints

### Public Endpoints

- `POST /api/customers/request_otp.php` - Request OTP
- `POST /api/customers/verify_otp.php` - Verify OTP
- `POST /api/customers/create.php` - Create customer
- `POST /api/customers/follow.php` - Record social follow
- `POST /api/customers/bill.php` - Submit bill
- `GET /api/customers/status.php` - Get customer status
- `GET /api/customers/options.php` - Get branch/waiter options
- `GET /api/customers/reward_settings.php` - Get reward settings

### Admin Endpoints (Require Authentication)

- `POST /api/auth/login.php` - Admin login
- `POST /api/auth/logout.php` - Admin logout
- `GET /api/auth/profile.php` - Get admin profile
- `GET /api/admin/customers.php` - List customers
- `GET /api/admin/birthdays.php` - Birthday list
- `GET /api/admin/top-referrals.php` - Top referrals
- `GET /api/admin/branch-waiters.php` - Branch/waiter config
- `POST /api/admin/branch-waiters.php` - Update branch/waiter config
- `GET /api/admin/reward-settings.php` - Get reward settings
- `POST /api/admin/reward-settings.php` - Update reward settings
- `POST /api/admin/redeem.php` - Redeem customer discount

### Setup Endpoints

- `GET /api/setup/check.php` - Check setup status
- `POST /api/setup/create.php` - Create initial admin

## Environment Variables

### Database
- `DB_HOST` - Database host (default: localhost)
- `DB_NAME` - Database name
- `DB_USER` - Database username
- `DB_PASS` - Database password

### OTP Configuration
- `OTP_PROVIDER` - OTP delivery method: "mock" or "whatsapp"

### WhatsApp API
- `WA_BUSINESS_ID` - WhatsApp Business Account ID
- `WA_PHONE_NUMBER_ID` - Phone Number ID
- `WA_ACCESS_TOKEN` - Permanent Access Token
- `WA_API_VERSION` - API version (default: v20.0)
- `WA_DEFAULT_COUNTRY_CODE` - Country code (default: 91 for India)
- `WA_OTP_TEMPLATE_NAME` - Template name (default: eatersstop_otp)
- `WA_OTP_TEMPLATE_LANG` - Template language (default: en_US)

## Development Mode

For local development without WhatsApp:

1. Set `OTP_PROVIDER=mock` in `.env`
2. OTP codes will be displayed in the API response (for testing only)
3. No actual SMS/WhatsApp messages will be sent

## Production Deployment

1. Set `OTP_PROVIDER=whatsapp` in `.env`
2. Configure valid WhatsApp API credentials
3. Ensure `.env` and `secrets.php` are NOT accessible via web
4. Enable HTTPS for secure API communication
5. Set appropriate CORS allowed origins in `config.php`

## CORS Configuration

Allowed origins are configured in `config.php`:
```php
$allowed = [
  'https://eatersstopdemo.netlify.app',
  'https://creativecodex.tech',
  'https://eatersstop.in',
  'http://localhost:5173',
  'http://localhost:3000',
];
```

## Troubleshooting

### Database Connection Issues
- Verify database credentials in `.env`
- Check if MySQL service is running
- Ensure database exists and schema is imported

### WhatsApp OTP Not Sending
- Verify WhatsApp credentials in `.env`
- Check if template is approved
- Use `api/customers/diagnose_wa.php` to test WhatsApp connection
- Check PHP error logs

### CORS Errors
- Add your frontend URL to the allowed origins in `config.php`
- Ensure Apache/Nginx CORS headers are not conflicting

### 500 Internal Server Error
- Check PHP error logs
- Verify file permissions
- Ensure all required PHP extensions are enabled

## Security Notes

- Never commit `.env` or `secrets.php` files
- Use strong database passwords
- Rotate WhatsApp access tokens regularly
- Keep PHP and dependencies updated
- Enable HTTPS in production
- Implement rate limiting for OTP endpoints
- Monitor for suspicious activity

## Support

For issues or questions, contact the development team.

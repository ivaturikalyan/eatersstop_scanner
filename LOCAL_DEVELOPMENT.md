# Local Development Setup Guide

This guide will help you run the EatersStop project on your local Windows machine.

## Prerequisites

✅ You already have:
- Node.js v22.17.0
- npm v10.9.2
- PHP 8.5.4

You still need:
- **MySQL 8.0+** or **MariaDB 10.5+**
- **XAMPP** or **WAMP** (recommended for Windows) OR separate MySQL installation

## Step 1: Install and Setup MySQL

### Option A: Using XAMPP (Recommended for Windows)

1. Download XAMPP from: https://www.apachefriends.org/download.html
2. Install XAMPP to `C:\xampp`
3. Start **XAMPP Control Panel**
4. Start **Apache** and **MySQL** services
5. Click **Admin** next to MySQL to open phpMyAdmin

### Option B: Using MySQL Installer

1. Download from: https://dev.mysql.com/downloads/installer/
2. Install MySQL Server and MySQL Workbench
3. Set root password during installation

## Step 2: Create Local Database

### Using phpMyAdmin (XAMPP):

1. Open: http://localhost/phpmyadmin
2. Click **New** to create a database
3. Database name: `eatersstop`
4. Collation: `utf8mb4_general_ci`
5. Click **Create**

### Using MySQL Command Line:

```bash
mysql -u root -p
CREATE DATABASE eatersstop CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
EXIT;
```

## Step 3: Import Database Schema

In phpMyAdmin or MySQL command line:

```bash
# Command line method:
mysql -u root -p eatersstop < "c:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan\api\schema.sql"
```

Or in phpMyAdmin:
1. Select `eatersstop` database
2. Click **Import** tab
3. Choose file: `api/schema.sql`
4. Click **Go**

## Step 4: Configure API (.env)

The API is already configured in `api/.env` with:

```env
DB_HOST=localhost
DB_NAME=eatersstop
DB_USER=root
DB_PASS=9948318650
OTP_PROVIDER=whatsapp
```

**If your MySQL root password is different**, update `DB_PASS` in `api/.env`

## Step 5: Configure Frontend (.env)

Update the frontend `.env` file to point to localhost:

**Current (Production):**
```env
VITE_API_URL=http://13.206.113.176/api
```

**For Local Development:**
```env
VITE_API_URL=http://localhost:8000
```

## Step 6: Start Development Servers

### Terminal 1 - Start PHP Backend (API):

```bash
cd "c:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan\api"
php -S localhost:8000
```

The API will be available at: **http://localhost:8000**

### Terminal 2 - Start Frontend (React/Vite):

```bash
cd "c:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan"
npm run dev
```

The frontend will be available at: **http://localhost:5173**

## Step 7: Access the Application

- **Customer Portal:** http://localhost:5173
- **Admin Login:** http://localhost:5173/admin/login
- **Admin Dashboard:** http://localhost:5173/admin/dashboard

### Create Admin User

Run this in MySQL to create an admin account:

```sql
USE eatersstop;

-- Password: admin123
INSERT INTO admins (email, password_hash) 
VALUES ('admin@eatersstop.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
```

Login with:
- **Email:** admin@eatersstop.com
- **Password:** admin123

## Step 8: Development Workflow

### Making Changes:

1. **Frontend changes** (React/TypeScript):
   - Edit files in `src/`
   - Vite will auto-reload (hot module replacement)

2. **Backend changes** (PHP):
   - Edit files in `api/`
   - No auto-reload - refresh browser or restart PHP server

3. **Database changes**:
   - Update `api/schema.sql`
   - Re-import or run specific SQL commands

### Building for Production:

```bash
# Build frontend
npm run build

# Output will be in dist/ folder
# Upload dist/ contents to production server
```

## Troubleshooting

### PHP Server Issues:

**Port 8000 already in use?**
```bash
# Use a different port:
php -S localhost:8001
# Update VITE_API_URL to http://localhost:8001
```

**MySQL connection failed?**
- Check XAMPP/MySQL is running
- Verify database name, username, password in `api/.env`
- Test connection: `mysql -u root -p` (enter your password)

### Frontend Issues:

**"Network Error" or "Failed to fetch"?**
- Check if PHP backend is running on port 8000
- Verify `VITE_API_URL` in `.env` is correct
- Check browser console for CORS errors

**Port 5173 already in use?**
```bash
# Vite will automatically try 5174, 5175, etc.
# Or specify port:
npm run dev -- --port 3000
```

### Database Issues:

**"Access denied for user 'root'@'localhost'"?**
- Update `DB_PASS` in `api/.env` with your actual MySQL root password

**"Unknown database 'eatersstop'"?**
- Create the database using Step 2 above

## OTP Testing in Local Development

The app is configured with `OTP_PROVIDER=whatsapp` which sends real WhatsApp messages.

**For local testing without sending real messages:**

1. Edit `api/.env`:
   ```env
   OTP_PROVIDER=mock
   ```

2. When registering a customer, the OTP code will be shown on the screen instead of sending via WhatsApp

3. Use the displayed code to verify the customer

## File Structure

```
eatersstop develop scan/
├── api/                    # PHP Backend
│   ├── .env               # Backend configuration
│   ├── config.php         # Database & helper functions
│   ├── schema.sql         # Database schema
│   ├── admin/             # Admin API endpoints
│   ├── auth/              # Authentication endpoints
│   ├── customers/         # Customer API endpoints
│   └── setup/             # Setup & installation
├── src/                   # React Frontend
│   ├── components/        # Reusable components
│   ├── pages/             # Page components
│   ├── lib/               # Utilities (api.ts, etc.)
│   └── App.tsx            # Main app component
├── dist/                  # Build output (after npm run build)
├── .env                   # Frontend configuration
├── package.json           # Node dependencies
└── vite.config.ts         # Vite build configuration
```

## Quick Commands Reference

```bash
# Install dependencies
npm install

# Start frontend dev server
npm run dev

# Start PHP backend
cd api && php -S localhost:8000

# Build for production
npm run build

# Run type checking
npm run build  # Also runs tsc -b

# Access MySQL
mysql -u root -p

# View PHP errors
# Check: C:\xampp\apache\logs\error.log (if using XAMPP)
```

## Production Deployment

When ready to deploy changes to production:

1. **Build frontend:**
   ```bash
   npm run build
   ```

2. **Upload to server:**
   ```bash
   scp -i "LightsailDefaultKey-ap-south-1.pem" -r dist/* ubuntu@13.206.113.176:/var/www/eatersstop/
   ```

3. **Upload API changes:**
   ```bash
   scp -i "LightsailDefaultKey-ap-south-1.pem" api/admin/birthdays.php ubuntu@13.206.113.176:/var/www/eatersstop/api/admin/
   ```

## Need Help?

- Check browser console (F12) for frontend errors
- Check PHP server terminal for backend errors
- Check MySQL errors in phpMyAdmin or command line
- Review `api/config.php` for database connection settings

Happy coding! 🚀

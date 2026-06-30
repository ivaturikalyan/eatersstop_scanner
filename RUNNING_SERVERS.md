# 🚀 EatersStop - Running Servers Guide

## ✅ Current Status

### Frontend (React + Vite)
- **Status**: ✅ Running
- **URL**: http://localhost:5173/
- **Technology**: React 18 + TypeScript + Vite + Tailwind CSS

### Backend (PHP API)
- **Status**: ⚠️ Running (Missing Extensions)
- **URL**: http://localhost:8000/
- **Technology**: PHP 8.5.4 Built-in Server

---

## 📊 Server Health Check

**Test the API**: http://localhost:8000/status

### Current Extensions Status:
- ✅ PDO: Loaded
- ❌ PDO MySQL: **NOT LOADED** (Required for database)
- ❌ cURL: **NOT LOADED** (Required for WhatsApp API)
- ✅ JSON: Loaded
- ✅ Session: Loaded

---

## ⚙️ Enable Missing PHP Extensions

### Option 1: Enable in php.ini (Recommended)

1. Open PHP configuration file:
   ```
   C:\php\php.ini
   ```

2. Find these lines and remove the semicolon (;) at the start:
   ```ini
   ;extension=curl
   ;extension=pdo_mysql
   ```

3. Change them to:
   ```ini
   extension=curl
   extension=pdo_mysql
   ```

4. Save the file

5. **Restart the PHP server** (I'll restart it for you automatically)

### Option 2: Use XAMPP (Complete Environment)

If you prefer a complete PHP development environment:

1. **Download XAMPP**: https://www.apachefriends.org/download.html
2. **Install XAMPP** to `C:\xampp\`
3. **Copy API folder**:
   ```
   Copy: C:\Users\Asus\OneDrive\Desktop\ase technology\eatersstop develop scan\api
   To: C:\xampp\htdocs\api
   ```
4. **Start Apache and MySQL** from XAMPP Control Panel
5. **Access API at**: http://localhost/api/

---

## 🔗 API Endpoints

### Public Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | API Information |
| GET | `/status` | Health Check |
| GET | `/customers/options` | Get branches & waiters |
| POST | `/customers/request-otp` | Request OTP |
| POST | `/customers/verify-otp` | Verify OTP |
| POST | `/customers/create` | Create customer |
| POST | `/customers/follow` | Record social follow |
| POST | `/customers/bill` | Submit bill |
| GET | `/customers/status` | Get customer status |

### Admin Endpoints (Require Auth Token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Admin login |
| GET | `/admin/customers` | List all customers |
| GET | `/admin/birthdays` | Birthday list |
| GET | `/admin/top-referrals` | Top referrals |
| POST | `/admin/redeem` | Redeem discount |
| GET/POST | `/admin/branch-waiters` | Manage branches |
| GET/POST | `/admin/reward-settings` | Manage rewards |

### Setup Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/setup/check` | Check if admin exists |
| POST | `/setup/create` | Create first admin |

---

## 🔄 Switch Frontend to Local API

To use the local PHP server instead of production:

1. Edit: `.env`
2. Change:
   ```env
   VITE_API_URL=https://eatersstop.in/api
   ```
   To:
   ```env
   VITE_API_URL=http://localhost:8000
   ```
3. Restart the Vite dev server (Ctrl+C and run `npm run dev`)

---

## 🧪 Testing the API

### Test Health Check
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/status" -Method GET
```

### Test Root Endpoint
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/" -Method GET
```

### Test Customer Options (No Database Required)
```powershell
Invoke-RestMethod -Uri "http://localhost:8000/customers/options" -Method GET
```

---

## 🗄️ Database Setup

### 1. Install MySQL

**Option A**: Use XAMPP (includes MySQL)
**Option B**: Install MySQL Community Server: https://dev.mysql.com/downloads/mysql/

### 2. Create Database

```sql
CREATE DATABASE u923569146_eatersstop;
```

### 3. Import Schema

```bash
mysql -u root -p u923569146_eatersstop < api/schema.sql
```

Or use phpMyAdmin:
1. Open: http://localhost/phpmyadmin
2. Select database: `u923569146_eatersstop`
3. Import: `api/schema.sql`

### 4. Update Database Credentials

Edit `api/.env`:
```env
DB_HOST=localhost
DB_NAME=u923569146_eatersstop
DB_USER=root
DB_PASS=your_mysql_password
```

---

## 🔐 OTP Configuration

### Development Mode (No WhatsApp)

Edit `api/.env`:
```env
OTP_PROVIDER=mock
```

OTP codes will be displayed in the API response (for testing only).

### Production Mode (WhatsApp)

Edit `api/.env`:
```env
OTP_PROVIDER=whatsapp
WA_BUSINESS_ID=1206983211519756
WA_PHONE_NUMBER_ID=1159157677284491
WA_ACCESS_TOKEN=your_token_here
```

---

## 🛑 Stop Servers

### Stop React Dev Server
Press `Ctrl + C` in the terminal running `npm run dev`

### Stop PHP Server
Press `Ctrl + C` in the terminal running `php -S localhost:8000`

---

## 🎯 Quick Start Checklist

- [x] Frontend running on http://localhost:5173/
- [x] PHP server running on http://localhost:8000/
- [ ] Enable PDO MySQL extension in php.ini
- [ ] Enable cURL extension in php.ini
- [ ] Install MySQL database
- [ ] Import database schema
- [ ] Update .env with local API URL
- [ ] Test API endpoints

---

## 📝 Current Configuration

### Frontend `.env`
```env
VITE_API_URL=https://eatersstop.in/api
VITE_INSTAGRAM_URL=https://www.instagram.com/eaters_stop_vizag?igsh=MWdwMDE3eXFuY21kdg%3D%3D
VITE_FACEBOOK_URL=https://www.facebook.com/eatersstopvizag?mibextid=ZbWKwL
```

### API `api/.env`
```env
DB_HOST=localhost
DB_NAME=u923569146_eatersstop
DB_USER=u923569146_eatersstop
DB_PASS=Eatersstop@123

OTP_PROVIDER=whatsapp
WA_BUSINESS_ID=1206983211519756
WA_PHONE_NUMBER_ID=1159157677284491
WA_ACCESS_TOKEN=[configured]
WA_API_VERSION=v20.0
WA_DEFAULT_COUNTRY_CODE=91
WA_OTP_TEMPLATE_NAME=eatersstop_otp
WA_OTP_TEMPLATE_LANG=en_US
```

---

## 🐛 Troubleshooting

### Frontend Not Loading
- Check if Vite server is running: http://localhost:5173/
- Check browser console for errors
- Restart dev server: `npm run dev`

### API Returns 500 Error
- Check PHP error logs in terminal
- Verify PDO MySQL extension is enabled
- Check database connection in `.env`

### Database Connection Failed
- Verify MySQL is running
- Check database credentials in `api/.env`
- Ensure database exists: `u923569146_eatersstop`

### WhatsApp OTP Not Sending
- Set `OTP_PROVIDER=mock` for testing
- Check cURL extension is enabled
- Verify WhatsApp credentials in `api/.env`

---

## 📚 Additional Resources

- **API Documentation**: `api/README.md`
- **Extension Setup**: `api/enable-extensions.md`
- **Database Schema**: `api/schema.sql`
- **React App**: http://localhost:5173/
- **PHP API**: http://localhost:8000/status

---

**Last Updated**: June 30, 2026  
**Project**: EatersStop Scan & Save  
**Version**: 1.0.0

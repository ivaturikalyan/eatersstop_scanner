# Enable Required PHP Extensions

## Missing Extensions:
- PDO MySQL (pdo_mysql)
- cURL (curl)

## How to Enable:

1. Open PHP configuration file:
   ```
   C:\php\php.ini
   ```

2. Find and uncomment (remove the semicolon) these lines:
   ```ini
   ;extension=curl
   ;extension=pdo_mysql
   ```
   
   Change to:
   ```ini
   extension=curl
   extension=pdo_mysql
   ```

3. Save the file and restart PHP

## Alternative: Use XAMPP

If you prefer a complete PHP development environment:
1. Install XAMPP from https://www.apachefriends.org/
2. Copy the `api` folder to `C:\xampp\htdocs\`
3. Start Apache and MySQL from XAMPP Control Panel
4. Access API at: http://localhost/api/

## Quick Fix for Testing:

You can use the PHP built-in server for basic testing (without database):
```bash
cd api
php -S localhost:8000
```

Then access: http://localhost:8000/

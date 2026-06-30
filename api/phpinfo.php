<?php
// Quick PHP configuration check
echo "PHP Version: " . phpversion() . "\n\n";

echo "Required Extensions:\n";
echo "- PDO: " . (extension_loaded('pdo') ? '✓ Loaded' : '✗ Not loaded') . "\n";
echo "- PDO MySQL: " . (extension_loaded('pdo_mysql') ? '✓ Loaded' : '✗ Not loaded') . "\n";
echo "- cURL: " . (extension_loaded('curl') ? '✓ Loaded' : '✗ Not loaded') . "\n";
echo "- JSON: " . (extension_loaded('json') ? '✓ Loaded' : '✗ Not loaded') . "\n";
echo "- Session: " . (extension_loaded('session') ? '✓ Loaded' : '✗ Not loaded') . "\n\n";

echo "Database Configuration (from config.php):\n";
require_once __DIR__ . '/config.php';
echo "- DB_HOST: " . DB_HOST . "\n";
echo "- DB_NAME: " . DB_NAME . "\n";
echo "- DB_USER: " . DB_USER . "\n";
echo "- OTP_PROVIDER: " . OTP_PROVIDER . "\n\n";

echo "Server: PHP built-in server is running!\n";

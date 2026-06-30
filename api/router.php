<?php
// Router script for PHP built-in server
// All API requests are routed through index.php

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));

// For static files (images, css, js, etc.), let PHP handle them
if (preg_match('/\.(?:png|jpg|jpeg|gif|ico|css|js|svg|woff|woff2|ttf|eot)$/', $uri)) {
    return false; // Let PHP's built-in server handle static files
}

// All other requests go through index.php (our main router)
require __DIR__ . '/index.php';
return true;

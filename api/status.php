<?php
header('Content-Type: application/json');

$status = [
    'api' => 'EatersStop API',
    'version' => '1.0.0',
    'timestamp' => date('Y-m-d H:i:s'),
    'server' => [
        'php_version' => phpversion(),
        'sapi' => php_sapi_name(),
        'os' => PHP_OS,
    ],
    'extensions' => [
        'pdo' => extension_loaded('pdo'),
        'pdo_mysql' => extension_loaded('pdo_mysql'),
        'curl' => extension_loaded('curl'),
        'json' => extension_loaded('json'),
        'session' => extension_loaded('session'),
    ],
    'config' => [
        'max_execution_time' => ini_get('max_execution_time'),
        'memory_limit' => ini_get('memory_limit'),
        'upload_max_filesize' => ini_get('upload_max_filesize'),
    ],
];

// Check if database can connect (only if PDO MySQL is loaded)
if (extension_loaded('pdo_mysql')) {
    try {
        require_once __DIR__ . '/config.php';
        $pdo = db();
        $status['database'] = [
            'connected' => true,
            'host' => DB_HOST,
            'name' => DB_NAME,
        ];
    } catch (Exception $e) {
        $status['database'] = [
            'connected' => false,
            'error' => $e->getMessage(),
        ];
    }
} else {
    $status['database'] = [
        'connected' => false,
        'error' => 'PDO MySQL extension not loaded',
    ];
}

echo json_encode($status, JSON_PRETTY_PRINT);

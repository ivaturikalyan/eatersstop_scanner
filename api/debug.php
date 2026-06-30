<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);

header('Content-Type: application/json');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = [
  'https://eatersstopdemo.netlify.app',
  'https://forestgreen-ostrich-966374.hostingersite.com',
  'http://localhost:5173',
];
if (in_array($origin, $allowed)) {
  header('Access-Control-Allow-Origin: ' . $origin);
}
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

// Test DB connection
try {
    $pdo = new PDO('mysql:host=localhost;dbname=u923569146_eatersstop;charset=utf8mb4', 'u923569146_eatersstop', 'Eatersstop@123', [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    ]);
    echo json_encode(['ok' => true, 'db' => 'connected']);
} catch (Exception $e) {
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}

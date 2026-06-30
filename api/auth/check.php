<?php
// GET /api/auth/check — Check if admin is logged in
$header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (strpos($header, 'Bearer ') !== 0) {
    json_ok(['authenticated' => false]);
}

$token = substr($header, 7);
$pdo = db();
$stmt = $pdo->prepare('SELECT id, email FROM admins WHERE auth_token = ? AND token_expires_at > NOW()');
$stmt->execute([$token]);
$admin = $stmt->fetch();

if ($admin) {
    json_ok(['authenticated' => true, 'id' => $admin['id'], 'email' => $admin['email']]);
} else {
    json_ok(['authenticated' => false]);
}

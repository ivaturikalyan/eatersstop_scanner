<?php
// POST /api/auth/login — Admin login (returns token)
$body = input();
$email = trim($body['email'] ?? '');
$password = $body['password'] ?? '';

if (!$email || !$password) {
    json_err('Email and password required.');
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id, email, password_hash FROM admins WHERE email = ?');
$stmt->execute([$email]);
$admin = $stmt->fetch();

if (!$admin || !password_verify($password, $admin['password_hash'])) {
    json_err('Invalid credentials.', 401);
}

// Generate token, store in DB, expire in 24h
$token = generate_token();
$expires = date('Y-m-d H:i:s', strtotime('+24 hours'));
$stmt = $pdo->prepare('UPDATE admins SET auth_token = ?, token_expires_at = ? WHERE id = ?');
$stmt->execute([$token, $expires, $admin['id']]);

json_ok([
    'token' => $token,
    'id' => $admin['id'],
    'email' => $admin['email'],
]);

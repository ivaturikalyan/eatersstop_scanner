<?php
// POST /api/setup/create — Create first admin account (one-time only)
$body = input();
$email = trim($body['email'] ?? '');
$password = $body['password'] ?? '';

if (!$email || !$password) {
    json_err('Email and password required.');
}
if (strlen($password) < 8) {
    json_err('Password must be at least 8 characters.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    json_err('Invalid email address.');
}

$pdo = db();

// Check if setup is already done
$stmt = $pdo->prepare("SELECT `value` FROM system_settings WHERE `key` = 'admin_setup'");
$stmt->execute();
$row = $stmt->fetch();
if ($row) {
    $val = json_decode($row['value'], true);
    if (($val['complete'] ?? false) === true) {
        json_err('Admin already set up.', 403);
    }
}

// Check no admin exists
$stmt = $pdo->query('SELECT COUNT(*) AS cnt FROM admins');
$cnt = $stmt->fetch()['cnt'] ?? 0;
if ($cnt > 0) {
    json_err('Admin already set up.', 403);
}

// Create admin
$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)');
$stmt->execute([$email, $hash]);

// Flip the setup flag
$stmt = $pdo->prepare("UPDATE system_settings SET `value` = '{\"complete\": true}' WHERE `key` = 'admin_setup'");
$stmt->execute();

json_ok(['message' => 'Admin created successfully.'], 201);

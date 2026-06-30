<?php
// GET/POST /api/auth/profile — View/update admin profile settings
require_admin();

$adminId = (int) $_REQUEST['_admin_id'];
$pdo = db();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare('SELECT id, email, created_at FROM admins WHERE id = ?');
    $stmt->execute([$adminId]);
    $admin = $stmt->fetch();

    if (!$admin) {
        json_err('Admin not found.', 404);
    }

    json_ok($admin);
}

$body = input();
$email = trim($body['email'] ?? '');
$currentPassword = $body['current_password'] ?? '';
$newPassword = $body['new_password'] ?? '';

if ($email === '' && $newPassword === '') {
    json_err('No profile changes were provided.');
}

if ($currentPassword === '') {
    json_err('Current password is required to save profile changes.');
}

$stmt = $pdo->prepare('SELECT id, email, password_hash, created_at FROM admins WHERE id = ?');
$stmt->execute([$adminId]);
$admin = $stmt->fetch();

if (!$admin) {
    json_err('Admin not found.', 404);
}

if (!password_verify($currentPassword, $admin['password_hash'])) {
    json_err('Current password is incorrect.', 401);
}

$nextEmail = $email !== '' ? $email : $admin['email'];
if (!filter_var($nextEmail, FILTER_VALIDATE_EMAIL)) {
    json_err('Enter a valid email address.');
}

if (strcasecmp($nextEmail, $admin['email']) !== 0) {
    $stmt = $pdo->prepare('SELECT id FROM admins WHERE email = ? AND id != ?');
    $stmt->execute([$nextEmail, $adminId]);
    if ($stmt->fetch()) {
        json_err('That email is already in use by another admin.');
    }
}

$nextPasswordHash = $admin['password_hash'];
if ($newPassword !== '') {
    if (strlen($newPassword) < 8) {
        json_err('New password must be at least 8 characters long.');
    }
    $nextPasswordHash = password_hash($newPassword, PASSWORD_DEFAULT);
}

$stmt = $pdo->prepare('UPDATE admins SET email = ?, password_hash = ? WHERE id = ?');
$stmt->execute([$nextEmail, $nextPasswordHash, $adminId]);

json_ok([
    'id' => $adminId,
    'email' => $nextEmail,
    'created_at' => $admin['created_at'],
]);

<?php
// POST /api/customers/verify-otp — Verify 6-digit OTP
$body = input();
$id = (int) ($body['id'] ?? 0);
$code = $body['otp'] ?? '';

if (!$id || strlen($code) !== 6) {
    json_err('Customer ID and 6-digit code required.');
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id, otp_code, otp_expires_at, otp_verified, status FROM customers WHERE id = ?');
$stmt->execute([$id]);
$customer = $stmt->fetch();

if (!$customer) {
    json_err('Customer not found.', 404);
}

if (!$customer['otp_code'] || $customer['otp_code'] !== $code) {
    json_err('Wrong code. Please try again.');
}

if (strtotime($customer['otp_expires_at']) < time()) {
    json_err('Code expired. Please request a new one.');
}

$status = $customer['status'];

if (!$customer['otp_verified'] || $customer['status'] === 'pending_otp') {
    $status = $customer['status'] === 'pending_otp' ? 'otp_verified' : $customer['status'];
    $stmt = $pdo->prepare('UPDATE customers SET otp_verified = 1, status = ? WHERE id = ?');
    $stmt->execute([$status, $id]);
}

json_ok(['status' => $status]);

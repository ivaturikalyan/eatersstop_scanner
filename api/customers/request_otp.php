<?php
// POST /api/customers/request-otp — Re-send OTP for an existing customer by phone number
$body = input();
$phone = preg_replace('/\D/', '', $body['phone_number'] ?? '');

// Normalize phone number: Remove country code (91) if present
if (strlen($phone) > 10 && substr($phone, 0, 2) === '91') {
    $phone = substr($phone, 2);
}

if (strlen($phone) < 10) {
    json_err('Enter a valid phone number (at least 10 digits).');
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id, phone_number FROM customers WHERE phone_number = ? LIMIT 1');
$stmt->execute([$phone]);
$customer = $stmt->fetch();

if (!$customer) {
    json_err('No customer record found for this phone number. Please scan and register first.', 404);
}

$otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
$otpExpiry = date('Y-m-d H:i:s', strtotime('+5 minutes'));

$stmt = $pdo->prepare('UPDATE customers SET otp_code = ?, otp_expires_at = ?, otp_verified = 0 WHERE id = ?');
$stmt->execute([$otp, $otpExpiry, $customer['id']]);

$_SESSION['customer_id'] = $customer['id'];

$result = send_otp($phone, $otp);

if (!$result['ok']) {
    error_log('[OTP delivery failed] customer=' . $customer['id'] . ' phone=' . $phone . ' channel=' . $result['channel'] . ' err=' . $result['error']);
    json_ok([
        'id' => (int) $customer['id'],
        'channel' => $result['channel'] . ' (FAILED — showing code instead)',
        'dev_otp' => $otp,
    ]);
}

json_ok([
    'id' => (int) $customer['id'],
    'channel' => $result['channel'],
    'dev_otp' => $result['preview'],
]);

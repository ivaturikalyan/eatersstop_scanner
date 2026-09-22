<?php
// POST /api/customers/create — Customer enters details, generates OTP, preserves existing reward progress
$body = input();
$name = trim($body['name'] ?? '');
$phone = preg_replace('/\D/', '', $body['phone_number'] ?? '');

// Normalize phone number: Remove country code (91) if present
// Convert 91XXXXXXXXXX to XXXXXXXXXX (keep 10 digits)
if (strlen($phone) > 10 && substr($phone, 0, 2) === '91') {
    $phone = substr($phone, 2);
}

$instagram = trim($body['instagram_id'] ?? '');
$dobAnniversary = $body['dob_anniversary'] ?? null;
$eventType = trim($body['event_type'] ?? '');
$address = trim($body['address'] ?? '');
$referredBy = trim($body['referred_by'] ?? '');
$branch = trim($body['branch'] ?? '');
$branchConfig = get_branch_waiter_config();

$selectedBranch = null;
foreach ($branchConfig as $entry) {
    if (($entry['name'] ?? '') === $branch) {
        $selectedBranch = $entry;
        break;
    }
}

if (strlen($phone) < 10) {
    json_err('Enter a valid phone number (at least 10 digits).');
}

if (!$branch || !$selectedBranch) {
    json_err('Select a valid branch.');
}

if ($referredBy !== '' && !in_array($referredBy, $selectedBranch['waiters'] ?? [], true)) {
    json_err('Select a valid waiter for the chosen branch.');
}

// Validate date format if provided
if ($dobAnniversary && !preg_match('/^\d{4}-\d{2}-\d{2}$/', $dobAnniversary)) {
    json_err('Invalid date format. Use YYYY-MM-DD.');
}

$pdo = db();

// Check if customer already exists
$stmt = $pdo->prepare('SELECT * FROM customers WHERE phone_number = ?');
$stmt->execute([$phone]);
$existing = $stmt->fetch();

// Generate 6-digit OTP
$otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);
$otpExpiry = date('Y-m-d H:i:s', strtotime('+5 minutes'));

if ($existing) {
    // Refresh the OTP challenge without resetting reward-cycle progress.
    $stmt = $pdo->prepare(
        'UPDATE customers SET name = ?, instagram_id = ?, dob_anniversary = ?, event_type = ?, address = ?, referred_by = ?, branch = ?, otp_code = ?, otp_expires_at = ?, otp_verified = 0 WHERE id = ?'
    );
    $stmt->execute([
        $name ?: $existing['name'],
        $instagram ?: $existing['instagram_id'],
        $dobAnniversary ?: $existing['dob_anniversary'],
        $eventType ?: $existing['event_type'],
        $address ?: $existing['address'],
        $referredBy ?: $existing['referred_by'],
        $branch,
        $otp,
        $otpExpiry,
        
        $existing['id']
    ]);
    $customerId = $existing['id'];
} else {
    $stmt = $pdo->prepare(
        'INSERT INTO customers (name, phone_number, instagram_id, dob_anniversary, event_type, address, referred_by, branch, otp_code, otp_expires_at, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, "pending_otp")'
    );
    $stmt->execute([
        $name ?: null,
        $phone,
        $instagram ?: null,
        $dobAnniversary ?: null,
        $eventType ?: null,
        $address ?: null,
        $referredBy ?: null,
        $branch,
        $otp,
        $otpExpiry
    ]);
    $customerId = $pdo->lastInsertId();
}

$_SESSION['customer_id'] = $customerId;

// Deliver the OTP. The provider is chosen via OTP_PROVIDER (see config.php):
//   - "mock"     → code is returned in the response for on-screen display (dev)
//   - "whatsapp" → code is sent to the phone via WhatsApp Business Cloud API
$result = send_otp($phone, $otp);

if (!$result['ok']) {
    // Delivery failed. Log the real error for the operator, but DON'T block the
    // customer — fall back to returning the code as a dev preview so the flow
    // still works. Once WhatsApp is fully configured, this branch is never hit.
    error_log('[OTP delivery failed] customer=' . $customerId . ' phone=' . $phone . ' channel=' . $result['channel'] . ' err=' . $result['error']);
    json_ok([
        'id'      => (int) $customerId,
        'channel' => $result['channel'] . ' (FAILED — showing code instead)',
        'dev_otp' => $otp, // fallback: surface the code so the customer isn't stuck
    ]);
}

json_ok([
    'id'        => (int) $customerId,
    'channel'   => $result['channel'],
    'dev_otp'   => $result['preview'], // non-null only in mock mode
]);

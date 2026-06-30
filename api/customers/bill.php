<?php
// POST /api/customers/bill — Customer enters bill number for first-cycle unlock or post-used loyalty stamp
$body = input();
$id = (int) ($body['id'] ?? 0);
$bill = trim($body['bill_number'] ?? '');
$billAmount = isset($body['bill_amount']) && $body['bill_amount'] !== '' ? (float) $body['bill_amount'] : null;

if (!$id || strlen($bill) < 1) {
    json_err('Customer ID and bill number required.');
}

$pdo = db();
$rewardSettings = get_reward_settings();
$requiredStamps = (int) $rewardSettings['loyalty_stamps_required'];

$stmt = $pdo->prepare('SELECT id, status, loyalty_stamps, loyalty_reward_available, loyalty_rewards_redeemed FROM customers WHERE id = ?');
$stmt->execute([$id]);
$customer = $stmt->fetch();

if (!$customer) {
    json_err('Customer not found.', 404);
}

// Calculate current financial year
$currentFy = get_current_financial_year();

// Check if bill number already exists anywhere in the reward system for this financial year
$stmt = $pdo->prepare(
    'SELECT id FROM customers WHERE (initial_bill_number = ? AND initial_bill_fy = ?) OR (redemption_bill_number = ? AND redemption_bill_fy = ?) AND id != ?'
);
$stmt->execute([$bill, $currentFy, $bill, $currentFy, $id]);
if ($stmt->fetch()) {
    json_err('This bill number is already used by another customer in the current financial year.');
}

$stmt = $pdo->prepare('SELECT id FROM customer_loyalty_events WHERE bill_number = ? AND financial_year = ? LIMIT 1');
$stmt->execute([$bill, $currentFy]);
if ($stmt->fetch()) {
    json_err('This bill number is already used by another customer in the current financial year.');
}

if ($customer['status'] === 'followed') {
    $stmt = $pdo->prepare(
        'UPDATE customers SET initial_bill_number = ?, initial_bill_amount = ?, initial_bill_fy = ?, discount_eligible = 1, status = "eligible" WHERE id = ?'
    );
    $stmt->execute([$bill, $billAmount, $currentFy, $id]);

    json_ok([
        'status' => 'eligible',
        'loyalty_stamps' => (int) $customer['loyalty_stamps'],
        'loyalty_reward_available' => (bool) $customer['loyalty_reward_available'],
        'reward_unlocked' => false,
    ]);
}

if ($customer['status'] !== 'used') {
    json_err('Bill submission is not available for the current customer stage.');
}

if ((int) $customer['loyalty_reward_available'] === 1) {
    json_err('A loyalty reward is already ready. Ask staff to redeem it before adding more visits.');
}

$nextStamps = min($requiredStamps, ((int) $customer['loyalty_stamps']) + 1);
$rewardUnlocked = $nextStamps >= $requiredStamps;
$cycleNumber = ((int) $customer['loyalty_rewards_redeemed']) + 1;

$stmt = $pdo->prepare(
    'INSERT INTO customer_loyalty_events (customer_id, bill_number, bill_amount, financial_year, event_type, cycle_number) VALUES (?, ?, ?, ?, "stamp", ?)'
);
$stmt->execute([$id, $bill, $billAmount, $currentFy, $cycleNumber]);

$stmt = $pdo->prepare(
    'UPDATE customers SET loyalty_stamps = ?, loyalty_reward_available = ?, loyalty_last_bill_number = ?, loyalty_last_bill_at = NOW() WHERE id = ?'
);
$stmt->execute([$nextStamps, $rewardUnlocked ? 1 : 0, $bill, $id]);

json_ok([
    'status' => 'used',
    'loyalty_stamps' => $nextStamps,
    'loyalty_reward_available' => $rewardUnlocked,
    'reward_unlocked' => $rewardUnlocked,
]);

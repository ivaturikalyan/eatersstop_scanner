<?php
// POST /api/admin/redeem — Redeem first-cycle reward or post-used loyalty reward
require_admin();

$body = input();
$id = (int) ($body['id'] ?? 0);
$bill = trim($body['redemption_bill_number'] ?? '');

if (!$id || strlen($bill) < 1) {
    json_err('Customer ID and redemption bill number required.');
}

$pdo = db();

$stmt = $pdo->prepare('SELECT id, status, discount_eligible, discount_used, loyalty_stamps, loyalty_reward_available, loyalty_rewards_redeemed FROM customers WHERE id = ?');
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

if ((int) $customer['discount_eligible'] === 1 && (int) $customer['discount_used'] === 0) {
    $stmt = $pdo->prepare(
        'UPDATE customers SET redemption_bill_number = ?, redemption_bill_fy = ?, discount_used = 1, approved_at = NOW(), approved_by = ?, status = "used" WHERE id = ? AND discount_eligible = 1 AND discount_used = 0'
    );
    $stmt->execute([$bill, $currentFy, $_REQUEST['_admin_id'], $id]);

    if ($stmt->rowCount() === 0) {
        json_err('Customer not found or already redeemed.');
    }

    json_ok(['message' => 'Discount redeemed successfully.', 'reward_type' => 'first_cycle']);
}

if ($customer['status'] === 'used' && (int) $customer['loyalty_reward_available'] === 1) {
    $cycleNumber = ((int) $customer['loyalty_rewards_redeemed']) + 1;

    $stmt = $pdo->prepare(
        'INSERT INTO customer_loyalty_events (customer_id, bill_number, financial_year, event_type, cycle_number) VALUES (?, ?, ?, "reward_redemption", ?)'
    );
    $stmt->execute([$id, $bill, $currentFy, $cycleNumber]);

    $stmt = $pdo->prepare(
        'UPDATE customers SET loyalty_stamps = 0, loyalty_reward_available = 0, loyalty_rewards_redeemed = loyalty_rewards_redeemed + 1, loyalty_last_reward_bill_number = ?, loyalty_last_reward_at = NOW(), approved_at = NOW(), approved_by = ? WHERE id = ? AND loyalty_reward_available = 1'
    );
    $stmt->execute([$bill, $_REQUEST['_admin_id'], $id]);

    if ($stmt->rowCount() === 0) {
        json_err('Loyalty reward not available for this customer.');
    }

    json_ok(['message' => 'Loyalty reward redeemed successfully.', 'reward_type' => 'loyalty']);
}

json_err('Customer is not currently eligible for redemption.');

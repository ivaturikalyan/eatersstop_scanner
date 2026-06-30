<?php
// GET /api/customers/status?id=123 — Get customer status
$id = (int) ($_GET['id'] ?? 0);
if (!$id) {
    json_err('Customer ID required.');
}

$pdo = db();
$stmt = $pdo->prepare('SELECT id, name, phone_number, instagram_id, dob_anniversary, referred_by, branch, otp_verified, followed_instagram, followed_facebook, initial_bill_number, discount_eligible, redemption_bill_number, discount_used, loyalty_stamps, loyalty_reward_available, loyalty_rewards_redeemed, loyalty_last_bill_number, loyalty_last_bill_at, loyalty_last_reward_bill_number, loyalty_last_reward_at, approved_at, approved_by, created_at, updated_at, status FROM customers WHERE id = ?');
$stmt->execute([$id]);
$customer = $stmt->fetch();

if (!$customer) {
    json_err('Customer not found.', 404);
}

json_ok($customer);

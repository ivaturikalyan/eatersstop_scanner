<?php
// GET/POST /api/admin/reward-settings — Manage reward configuration
require_admin();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    json_ok(get_reward_settings());
}

$body = input();
$saved = save_reward_settings([
    'first_cycle_discount_percent' => $body['first_cycle_discount_percent'] ?? null,
    'loyalty_reward_percent' => $body['loyalty_reward_percent'] ?? null,
    'loyalty_stamps_required' => $body['loyalty_stamps_required'] ?? null,
]);

json_ok($saved);

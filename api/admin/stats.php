<?php
// GET /api/admin/stats — Get dashboard statistics (admin only)
require_admin();

$pdo = db();

// Get reward settings for loyalty stamps target
$rewardSettings = get_reward_settings();
$stampsRequired = $rewardSettings['loyalty_stamps_required'] ?? 5;

// Get total customers
$totalStmt = $pdo->query("SELECT COUNT(*) FROM customers");
$totalCustomers = (int) $totalStmt->fetchColumn();

// Get eligible count (status = 'eligible')
$eligibleStmt = $pdo->query("SELECT COUNT(*) FROM customers WHERE status = 'eligible'");
$eligibleCount = (int) $eligibleStmt->fetchColumn();

// Get redeemed count (status = 'used')
$redeemedStmt = $pdo->query("SELECT COUNT(*) FROM customers WHERE status = 'used'");
$redeemedCount = (int) $redeemedStmt->fetchColumn();

// Get loyalty ready count (status = 'used' AND loyalty_stamps >= required AND loyalty_reward_available = 1)
$loyaltyReadyStmt = $pdo->prepare("
    SELECT COUNT(*) 
    FROM customers 
    WHERE status = 'used' 
    AND loyalty_stamps >= ? 
    AND loyalty_reward_available = 1
");
$loyaltyReadyStmt->execute([$stampsRequired]);
$loyaltyReadyCount = (int) $loyaltyReadyStmt->fetchColumn();

json_ok([
    'total_customers' => $totalCustomers,
    'eligible_count' => $eligibleCount,
    'redeemed_count' => $redeemedCount,
    'loyalty_ready_count' => $loyaltyReadyCount,
    'loyalty_stamps_required' => $stampsRequired,
]);

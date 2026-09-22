<?php
// Test script for stats.php
require __DIR__ . '/api/config.php';

$pdo = db();

// Get reward settings
$rewardSettings = get_reward_settings();
$stampsRequired = $rewardSettings['loyalty_stamps_required'] ?? 5;

// Get total customers
$totalStmt = $pdo->query("SELECT COUNT(*) FROM customers");
$totalCustomers = (int) $totalStmt->fetchColumn();

// Get eligible count
$eligibleStmt = $pdo->query("SELECT COUNT(*) FROM customers WHERE status = 'eligible'");
$eligibleCount = (int) $eligibleStmt->fetchColumn();

// Get redeemed count
$redeemedStmt = $pdo->query("SELECT COUNT(*) FROM customers WHERE status = 'used'");
$redeemedCount = (int) $redeemedStmt->fetchColumn();

// Get loyalty ready count
$loyaltyReadyStmt = $pdo->prepare("
    SELECT COUNT(*) 
    FROM customers 
    WHERE status = 'used' 
    AND loyalty_stamps >= ? 
    AND loyalty_reward_available = 1
");
$loyaltyReadyStmt->execute([$stampsRequired]);
$loyaltyReadyCount = (int) $loyaltyReadyStmt->fetchColumn();

echo "Stats Test Results:\n";
echo "===================\n";
echo "Total Customers: $totalCustomers\n";
echo "Eligible: $eligibleCount\n";
echo "Redeemed: $redeemedCount\n";
echo "Loyalty Ready: $loyaltyReadyCount\n";
echo "Stamps Required: $stampsRequired\n";
echo "\nJSON Output:\n";
echo json_encode([
    'total_customers' => $totalCustomers,
    'eligible_count' => $eligibleCount,
    'redeemed_count' => $redeemedCount,
    'loyalty_ready_count' => $loyaltyReadyCount,
    'loyalty_stamps_required' => $stampsRequired,
], JSON_PRETTY_PRINT) . "\n";

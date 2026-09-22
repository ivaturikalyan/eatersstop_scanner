<?php
// GET /api/admin/top-referrals — Top referrers by count (with optional month/year filter)
require_admin();

$pdo = db();

$month = $_GET['month'] ?? '';
$year = $_GET['year'] ?? '';

// Build WHERE clause for filtering
$where = "WHERE referred_by IS NOT NULL AND referred_by != ''";
$params = [];

if ($month && $year) {
    $where .= " AND MONTH(created_at) = ? AND YEAR(created_at) = ?";
    $params[] = (int) $month;
    $params[] = (int) $year;
} elseif ($month) {
    $where .= " AND MONTH(created_at) = ?";
    $params[] = (int) $month;
} elseif ($year) {
    $where .= " AND YEAR(created_at) = ?";
    $params[] = (int) $year;
}

$sql = "SELECT referred_by, branch, COUNT(*) AS referral_count
    FROM customers
    {$where}
    GROUP BY referred_by, branch
    ORDER BY referral_count DESC
    LIMIT 10";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$referrers = $stmt->fetchAll();

json_ok($referrers);

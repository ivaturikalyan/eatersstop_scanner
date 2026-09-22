<?php
// GET /api/admin/referral-reports — Get detailed referral reports with filters and pagination
require_admin();

$pdo = db();

$branch = $_GET['branch'] ?? '';
$waiter = $_GET['waiter'] ?? '';
$month = $_GET['month'] ?? '';
$year = $_GET['year'] ?? '';
$page = isset($_GET['page']) ? max(1, (int) $_GET['page']) : 1;
$per_page = isset($_GET['per_page']) ? max(1, min(100, (int) $_GET['per_page'])) : 50;

// Build WHERE clause
$where = "WHERE referred_by IS NOT NULL AND referred_by != ''";
$params = [];

if ($branch) {
    $where .= " AND branch = ?";
    $params[] = $branch;
}

if ($waiter) {
    $where .= " AND referred_by = ?";
    $params[] = $waiter;
}

if ($month) {
    $where .= " AND MONTH(created_at) = ?";
    $params[] = (int) $month;
}

if ($year) {
    $where .= " AND YEAR(created_at) = ?";
    $params[] = (int) $year;
}

// Get total count
$count_sql = "SELECT COUNT(*) FROM customers {$where}";
$count_stmt = $pdo->prepare($count_sql);
$count_stmt->execute($params);
$total = (int) $count_stmt->fetchColumn();

// Calculate pagination
$offset = ($page - 1) * $per_page;
$total_pages = (int) ceil($total / $per_page);

// Get paginated data
$sql = "SELECT 
    id,
    name,
    phone_number,
    instagram_id,
    dob_anniversary,
    event_type,
    address,
    referred_by,
    branch,
    status,
    initial_bill_number,
    loyalty_stamps,
    loyalty_rewards_redeemed,
    created_at
FROM customers
{$where}
ORDER BY created_at DESC
LIMIT {$per_page} OFFSET {$offset}";

$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$referrals = $stmt->fetchAll();

json_ok([
    'data' => $referrals,
    'pagination' => [
        'total' => $total,
        'page' => $page,
        'per_page' => $per_page,
        'total_pages' => $total_pages
    ]
]);


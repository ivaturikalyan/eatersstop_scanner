<?php
// GET /api/admin/customers — List customers with pagination & filters (admin only)
require_admin();

$pdo = db();

$search = $_GET['search'] ?? '';
$status = $_GET['status'] ?? '';
$branch = trim($_GET['branch'] ?? '');
$month = $_GET['month'] ?? '';
$year = $_GET['year'] ?? '';
$page = max(1, (int) ($_GET['page'] ?? 1));
$perPage = min(100, max(5, (int) ($_GET['per_page'] ?? 20)));
$offset = ($page - 1) * $perPage;

// Build WHERE clause
$where = 'WHERE 1=1';
$params = [];

if ($search) {
    $where .= ' AND (name LIKE ? OR phone_number LIKE ? OR instagram_id LIKE ? OR referred_by LIKE ? OR branch LIKE ? OR CAST(dob_anniversary AS CHAR) LIKE ? OR CAST(id AS CHAR) LIKE ?)';
    $like = "%{$search}%";
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
}

if ($status) {
    $where .= ' AND status = ?';
    $params[] = $status;
}

if ($branch !== '') {
    $where .= ' AND branch = ?';
    $params[] = $branch;
}

if ($month && $year) {
    $where .= ' AND MONTH(created_at) = ? AND YEAR(created_at) = ?';
    $params[] = (int) $month;
    $params[] = (int) $year;
} elseif ($month) {
    $where .= ' AND MONTH(created_at) = ?';
    $params[] = (int) $month;
} elseif ($year) {
    $where .= ' AND YEAR(created_at) = ?';
    $params[] = (int) $year;
}

// Get total count
$countStmt = $pdo->prepare("SELECT COUNT(*) FROM customers {$where}");
$countStmt->execute($params);
$total = (int) $countStmt->fetchColumn();

// Get paginated results (LIMIT/OFFSET can't be bound in MySQL prepared statements)
$sql = "SELECT * FROM customers {$where} ORDER BY created_at DESC LIMIT {$perPage} OFFSET {$offset}";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$customers = $stmt->fetchAll();

json_ok([
    'data' => $customers,
    'pagination' => [
        'total' => $total,
        'page' => $page,
        'per_page' => $perPage,
        'total_pages' => (int) ceil($total / $perPage),
    ],
]);

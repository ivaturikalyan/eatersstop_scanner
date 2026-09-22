<?php
// GET /api/admin/export-csv — Export all customers to CSV (no pagination limit)
require_admin();

$pdo = db();

// Build filters (same as customers.php)
$search = $_GET['search'] ?? '';
$status = $_GET['status'] ?? '';
$branch = $_GET['branch'] ?? '';
$month = $_GET['month'] ?? '';
$year = $_GET['year'] ?? '';

$where = 'WHERE 1=1';
$params = [];

if ($search) {
    $where .= ' AND (name LIKE ? OR phone_number LIKE ? OR instagram_id LIKE ?)';
    $searchTerm = '%' . $search . '%';
    $params[] = $searchTerm;
    $params[] = $searchTerm;
    $params[] = $searchTerm;
}

if ($status) {
    $where .= ' AND status = ?';
    $params[] = $status;
}

if ($branch) {
    $where .= ' AND branch = ?';
    $params[] = $branch;
}

if ($month) {
    $where .= ' AND MONTH(created_at) = ?';
    $params[] = (int) $month;
}

if ($year) {
    $where .= ' AND YEAR(created_at) = ?';
    $params[] = (int) $year;
}

// Get ALL records (no limit)
$sql = "SELECT * FROM customers {$where} ORDER BY created_at DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$customers = $stmt->fetchAll();

// Return as JSON (frontend will convert to CSV)
json_ok($customers);

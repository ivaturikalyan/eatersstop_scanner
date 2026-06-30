<?php
// GET /api/admin/top-referrals — Top referrers by count
require_admin();

$pdo = db();

$sql = "SELECT referred_by, branch, COUNT(*) AS referral_count
    FROM customers
    WHERE referred_by IS NOT NULL AND referred_by != ''
    GROUP BY referred_by, branch
    ORDER BY referral_count DESC
    LIMIT 10";

$stmt = $pdo->query($sql);
$referrers = $stmt->fetchAll();

json_ok($referrers);

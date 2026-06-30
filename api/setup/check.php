<?php
// GET /api/setup/check — Is admin setup complete?
$pdo = db();
$stmt = $pdo->prepare("SELECT `value` FROM system_settings WHERE `key` = 'admin_setup'");
$stmt->execute();
$row = $stmt->fetch();

$complete = false;
if ($row) {
    $val = json_decode($row['value'], true);
    $complete = $val['complete'] ?? false;
}

json_ok(['complete' => $complete]);

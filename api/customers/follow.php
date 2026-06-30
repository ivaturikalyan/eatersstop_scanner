<?php
// POST /api/customers/follow — Mark Instagram + Facebook as followed
$body = input();
$id = (int) ($body['id'] ?? 0);

if (!$id) {
    json_err('Customer ID required.');
}

$pdo = db();
$stmt = $pdo->prepare(
    'UPDATE customers SET followed_instagram = 1, followed_facebook = 1, status = "followed" WHERE id = ?'
);
$stmt->execute([$id]);

json_ok(['status' => 'followed']);

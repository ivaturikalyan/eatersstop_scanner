<?php
// POST /api/auth/logout — Admin logout (invalidate token)
require_admin();
$adminId = $_REQUEST['_admin_id'];

$pdo = db();
$stmt = $pdo->prepare('UPDATE admins SET auth_token = NULL, token_expires_at = NULL WHERE id = ?');
$stmt->execute([$adminId]);

json_ok();

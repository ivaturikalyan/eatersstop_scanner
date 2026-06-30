<?php
// GET /api/admin/birthdays — Upcoming birthdays (today + next 30 days)
require_admin();

$pdo = db();

$now = new DateTime();
$todayMonth = (int) $now->format('m');
$todayDay = (int) $now->format('d');

// Build list of month-day pairs for today through +30 days
$dates = [];
for ($i = 0; $i <= 30; $i++) {
    $d = clone $now;
    $d->modify("+{$i} days");
    $dates[] = [
        'month' => (int) $d->format('m'),
        'day'   => (int) $d->format('d'),
        'days_away' => $i,
    ];
}

// Build SQL CASE expressions for matching month/day
$monthCases = [];
$dayCases = [];
foreach ($dates as $dt) {
    $monthCases[] = $dt['month'];
    $dayCases[] = $dt['day'];
}

// Find customers whose dob_anniversary month+day matches any of the next 30 days
$placeholders = implode(',', array_fill(0, count($dates), '(?, ?)'));
$bindValues = [];
foreach ($dates as $dt) {
    $bindValues[] = $dt['month'];
    $bindValues[] = $dt['day'];
}

$sql = "SELECT *,
    MONTH(dob_anniversary) AS b_month,
    DAY(dob_anniversary) AS b_day
    FROM customers
    WHERE dob_anniversary IS NOT NULL AND dob_anniversary != ''
    AND (MONTH(dob_anniversary), DAY(dob_anniversary)) IN ({$placeholders})
    ORDER BY b_month, b_day";

$stmt = $pdo->prepare($sql);
$stmt->execute($bindValues);
$customers = $stmt->fetchAll();

// Split into today and upcoming
$today = [];
$upcoming = [];

foreach ($customers as $c) {
    $cMonth = (int) $c['b_month'];
    $cDay = (int) $c['b_day'];
    if ($cMonth === $todayMonth && $cDay === $todayDay) {
        $today[] = $c;
    } else {
        // Calculate days until this birthday from today
        $bdayThisYear = new DateTime($now->format('Y') . '-' . str_pad($cMonth, 2, '0', STR_PAD_LEFT) . '-' . str_pad($cDay, 2, '0', STR_PAD_LEFT));
        if ($bdayThisYear < $now) {
            $bdayThisYear->modify('+1 year');
        }
        $diff = (int) $now->diff($bdayThisYear)->days;
        $c['days_until'] = $diff;
        $upcoming[] = $c;
    }
}

usort($upcoming, fn($a, $b) => $a['days_until'] <=> $b['days_until']);

json_ok([
    'today' => $today,
    'upcoming' => $upcoming,
]);

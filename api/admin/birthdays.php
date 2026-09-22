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

// Get ALL customers with non-null birthdays, then filter in PHP to avoid MySQL strict mode issues
$sql = "SELECT * FROM customers WHERE dob_anniversary IS NOT NULL";

try {
    // Disable strict SQL mode first
    $pdo->exec("SET SESSION sql_mode = ''");
    $stmt = $pdo->query($sql);
    $allCustomers = $stmt->fetchAll();
} catch (PDOException $e) {
    error_log("Birthday API - PDO Error: " . $e->getMessage());
    // If we get a date error, try with explicit CAST to avoid validation
    $sql = "SELECT id, name, phone_number, instagram_id, 
            CAST(dob_anniversary AS CHAR) as dob_anniversary, 
            event_type, address, referred_by, branch, 
            otp_code, otp_expires_at, otp_verified,
            followed_instagram, followed_facebook,
            initial_bill_number, initial_bill_amount, initial_bill_fy,
            discount_eligible, redemption_bill_number, redemption_bill_fy,
            discount_used, loyalty_stamps, loyalty_reward_available,
            loyalty_rewards_redeemed, loyalty_last_bill_number, loyalty_last_bill_at,
            loyalty_last_reward_bill_number, loyalty_last_reward_at,
            approved_at, approved_by, created_at, updated_at, status
            FROM customers 
            WHERE dob_anniversary IS NOT NULL";
    $stmt = $pdo->query($sql);
    $allCustomers = $stmt->fetchAll();
}

error_log("Birthday API - Fetched " . count($allCustomers) . " customers with non-null birthdays");

// Filter valid dates and match against our date range
$customers = [];
foreach ($allCustomers as $c) {
    $dob = $c['dob_anniversary'];
    
    // Skip empty, null, or invalid dates
    if (!$dob || $dob === '' || $dob === '0000-00-00') {
        continue;
    }
    
    // Validate date format
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $dob)) {
        continue;
    }
    
    try {
        $bdayDate = new DateTime($dob);
        $bMonth = (int) $bdayDate->format('m');
        $bDay = (int) $bdayDate->format('d');
        
        // Check if this month/day is in our 30-day range
        foreach ($dates as $dt) {
            if ($dt['month'] == $bMonth && $dt['day'] == $bDay) {
                $c['b_month'] = $bMonth;
                $c['b_day'] = $bDay;
                $customers[] = $c;
                break;
            }
        }
    } catch (Exception $e) {
        // Skip invalid dates
        error_log("Birthday API - Skipped invalid date: " . $dob);
        continue;
    }
}

error_log("Birthday API - Found " . count($customers) . " customers with birthdays in next 30 days");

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

error_log("Birthday API - Today: " . count($today) . ", Upcoming: " . count($upcoming));

json_ok([
    'today' => $today,
    'upcoming' => $upcoming,
]);

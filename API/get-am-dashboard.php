<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit();
}

require_once 'db.php';

function relTimeFromNow(?string $datetime): string {
  if (!$datetime) return '';
  try {
    $dt = new DateTime($datetime);
    $now = new DateTime('now');
    $diff = max(0, $now->getTimestamp() - $dt->getTimestamp());
    $mins = intdiv($diff, 60);
    $hours = intdiv($diff, 3600);
    $days = intdiv($diff, 86400);

    if ($mins < 1) return 'just now';
    if ($mins < 60) return $mins . ' min ago';
    if ($hours < 24) return $hours . ' hours ago';
    return $days . ' days ago';
  } catch (Throwable $e) {
    return '';
  }
}

function buildFullName(array $row): string {
  $first = trim((string)($row['firstName'] ?? ''));
  $middle = trim((string)($row['middleName'] ?? ''));
  $last = trim((string)($row['lastName'] ?? ''));
  $name = trim($first . ($middle ? (' ' . $middle) : '') . ($last ? (' ' . $last) : ''));
  if ($name === '') {
    $name = trim((string)($row['firstName'] ?? '') . ' ' . (string)($row['lastName'] ?? ''));
  }
  return $name;
}

function normalizeStatus($raw): string {
  $status = strtolower(trim((string)$raw));
  if ($status === '1' || $status === 'active') return 'active';
  if ($status === '0' || $status === 'inactive') return 'inactive';
  return $status !== '' ? $status : 'inactive';
}

function calculateStreak(array $dates): int {
  if (!$dates) return 0;
  $dateSet = array_flip($dates);
  $current = new DateTime($dates[0]);
  $streak = 1;

  while (true) {
    $next = clone $current;
    $next->modify('-1 day');
    $nextStr = $next->format('Y-m-d');
    if (!isset($dateSet[$nextStr])) break;
    $streak++;
    $current = $next;
  }

  return $streak;
}

try {
  $rawInput = file_get_contents("php://input");
  $data = $rawInput ? (json_decode($rawInput, true) ?? []) : [];
  $data = is_array($data) ? $data : [];

  $am_member_id = isset($data['member_id']) && $data['member_id'] !== '' ? intval($data['member_id']) : null;
  if ($am_member_id === null && isset($_GET['member_id']) && $_GET['member_id'] !== '') {
    $am_member_id = intval($_GET['member_id']);
  }

  if ($am_member_id === null || $am_member_id <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'member_id is required']);
    exit();
  }

  $targetPerAarogyadoot = isset($data['target']) && $data['target'] !== '' ? max(1, intval($data['target'])) : 8;

  $designationMap = [
    'cmd' => 'Chief Managing Director',
    'md' => 'Managing Director',
    'tl' => 'Team Leader',
    'tc' => 'Taluka Coordinator',
    'dc' => 'District Coordinator',
    'am' => 'Area Manager',
    'aarogyadoot' => 'AarogyaDoot Member',
  ];

  $amSql = "SELECT
              member_id,
              aarogyadootIdNumber,
              firstName,
              middleName,
              lastName,
              designation,
              district,
              state,
              addressLine1,
              addressLine2,
              city,
              pinCode,
              mobileNumber,
              email,
              status,
              added_at
            FROM member_master
            WHERE member_id = ?
            LIMIT 1";

  $stmtAm = $conn->prepare($amSql);
  if (!$stmtAm) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (am): ' . $conn->error]);
    exit();
  }
  $stmtAm->bind_param("i", $am_member_id);
  $stmtAm->execute();
  $amResult = $stmtAm->get_result();
  if (!$amResult || $amResult->num_rows === 0) {
    echo json_encode(['status' => 'error', 'message' => 'AM not found for this member_id']);
    $stmtAm->close();
    exit();
  }
  $amRow = $amResult->fetch_assoc();
  $stmtAm->close();

  $designationKey = strtolower(trim((string)($amRow['designation'] ?? '')));
  $area = trim((string)($amRow['addressLine2'] ?? ''));
  if ($area === '') $area = trim((string)($amRow['city'] ?? ''));
  if ($area === '') $area = trim((string)($amRow['district'] ?? ''));
  if ($area === '') $area = trim((string)($amRow['state'] ?? ''));
  if ($area === '') $area = 'Assigned Area';

  $am = [
    'id' => ($amRow['aarogyadootIdNumber'] ?? null) ?: ('AM' . $am_member_id),
    'name' => buildFullName($amRow),
    'designation' => $designationMap[$designationKey] ?? ($amRow['designation'] ?? ''),
    'area' => $area,
    'district' => $amRow['district'] ?? null,
    'state' => $amRow['state'] ?? null,
    'phone' => $amRow['mobileNumber'] ?? null,
    'mobileNumber' => $amRow['mobileNumber'] ?? null,
    'email' => $amRow['email'] ?? null,
    'addressLine1' => $amRow['addressLine1'] ?? null,
    'addressLine2' => $amRow['addressLine2'] ?? null,
    'city' => $amRow['city'] ?? null,
    'pinCode' => $amRow['pinCode'] ?? null,
    'status' => normalizeStatus($amRow['status'] ?? 'active'),
    'aarogyadootIdNumber' => $amRow['aarogyadootIdNumber'] ?? null,
    'added_at' => $amRow['added_at'] ?? null,
  ];

  $dcSql = "SELECT
              dc.member_id,
              dc.aarogyadootIdNumber,
              dc.firstName,
              dc.middleName,
              dc.lastName,
              dc.mobileNumber,
              dc.email,
              dc.status,
              dc.district,
              dc.state,
              COUNT(DISTINCT tc.member_id) AS totalTCs,
              COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(tc.status, 'inactive'))) IN ('1','active') THEN 1 ELSE 0 END), 0) AS activeTCs,
              COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(tc.status, 'inactive'))) IN ('0','inactive') THEN 1 ELSE 0 END), 0) AS inactiveTCs,
              COUNT(DISTINCT ad.member_id) AS totalAarogyadoots,
              COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(ad.status, 'inactive'))) IN ('1','active') THEN 1 ELSE 0 END), 0) AS activeAarogyadoots,
              COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(ad.status, 'inactive'))) IN ('0','inactive') THEN 1 ELSE 0 END), 0) AS inactiveAarogyadoots,
              COUNT(DISTINCT u.user_id) AS totalRegistrations,
              COALESCE(SUM(CASE WHEN DATE(u.created_at) = CURDATE() THEN 1 ELSE 0 END), 0) AS registrationsToday,
              MAX(u.created_at) AS lastActive
            FROM member_master dc
            LEFT JOIN member_master tc
              ON tc.reports_to_role = 'dc'
             AND tc.reports_to_member_id = dc.member_id
            LEFT JOIN member_master ad
              ON ad.reports_to_role = 'tc'
             AND ad.reports_to_member_id = tc.member_id
            LEFT JOIN user_master u
              ON u.aarogyadootMemberId = ad.aarogyadootIdNumber
            WHERE dc.reports_to_role = 'am'
              AND dc.reports_to_member_id = ?
            GROUP BY dc.member_id
            ORDER BY registrationsToday DESC, totalRegistrations DESC";

  $stmtDcs = $conn->prepare($dcSql);
  if (!$stmtDcs) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (dcs): ' . $conn->error]);
    exit();
  }
  $stmtDcs->bind_param("i", $am_member_id);
  $stmtDcs->execute();
  $dcsResult = $stmtDcs->get_result();

  $dcs = [];
  $dcsById = [];
  while ($row = $dcsResult->fetch_assoc()) {
    $dcId = intval($row['member_id'] ?? 0);
    $totalADs = intval($row['totalAarogyadoots'] ?? 0);
    $activeADs = intval($row['activeAarogyadoots'] ?? 0);
    $coveragePercent = $totalADs > 0 ? intval(round(($activeADs / $totalADs) * 100)) : 0;
    $district = $row['district'] ?? '';

    $dc = [
      'member_id' => $dcId,
      'id' => (string)(($row['aarogyadootIdNumber'] ?? null) ?: ('DC' . $dcId)),
      'name' => buildFullName($row),
      'phone' => $row['mobileNumber'] ?? null,
      'email' => $row['email'] ?? null,
      'district' => $district,
      'state' => $row['state'] ?? null,
      'totalTCs' => intval($row['totalTCs'] ?? 0),
      'activeTCs' => intval($row['activeTCs'] ?? 0),
      'inactiveTCs' => intval($row['inactiveTCs'] ?? 0),
      'totalAarogyadoots' => $totalADs,
      'activeAarogyadoots' => $activeADs,
      'inactiveAarogyadoots' => intval($row['inactiveAarogyadoots'] ?? 0),
      'registrationsToday' => intval($row['registrationsToday'] ?? 0),
      'totalRegistrations' => intval($row['totalRegistrations'] ?? 0),
      'target' => max(0, $totalADs * $targetPerAarogyadoot),
      'tcTargetAchieved' => 0,
      'adTargetAchieved' => 0,
      'status' => normalizeStatus($row['status'] ?? 'active'),
      'lastActive' => $row['lastActive'] ?? null,
      'streak' => 0,
      'weeklyAvg' => 0,
      'monthlyAvg' => 0,
      'topTC' => '-',
      'topTaluka' => '-',
      'pendingTasks' => 0,
      'completedTasks' => 0,
      'healthCamps' => 0,
      'coveragePercent' => $coveragePercent,
      'population' => 0,
      'tcs' => [],
    ];
    $dcs[] = $dc;
    $dcsById[$dcId] = count($dcs) - 1;
  }
  $stmtDcs->close();

  $tcStatsSql = "SELECT
                   dc.member_id AS dc_member_id,
                   tc.member_id AS tc_member_id,
                   tc.aarogyadootIdNumber,
                   tc.taluka,
                   tc.district,
                   tc.state,
                   tc.mobileNumber,
                   tc.email,
                   tc.status,
                   tc.firstName,
                   tc.middleName,
                   tc.lastName,
                   COUNT(DISTINCT ad.member_id) AS totalAarogyadoots,
                   COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(ad.status, 'inactive'))) IN ('1','active') THEN 1 ELSE 0 END), 0) AS activeAarogyadoots,
                   COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(ad.status, 'inactive'))) IN ('0','inactive') THEN 1 ELSE 0 END), 0) AS inactiveAarogyadoots,
                   COUNT(DISTINCT u.user_id) AS totalRegistrations,
                   COALESCE(SUM(CASE WHEN DATE(u.created_at) = CURDATE() THEN 1 ELSE 0 END), 0) AS registrationsToday,
                   MAX(u.created_at) AS lastActive
                 FROM member_master dc
                 JOIN member_master tc
                   ON tc.reports_to_role = 'dc'
                  AND tc.reports_to_member_id = dc.member_id
                 LEFT JOIN member_master ad
                   ON ad.reports_to_role = 'tc'
                  AND ad.reports_to_member_id = tc.member_id
                 LEFT JOIN user_master u
                   ON u.aarogyadootMemberId = ad.aarogyadootIdNumber
                 WHERE dc.reports_to_role = 'am'
                   AND dc.reports_to_member_id = ?
                 GROUP BY dc.member_id, tc.member_id";

  $stmtTcStats = $conn->prepare($tcStatsSql);
  if (!$stmtTcStats) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (tc stats): ' . $conn->error]);
    exit();
  }
  $stmtTcStats->bind_param("i", $am_member_id);
  $stmtTcStats->execute();
  $tcStatsResult = $stmtTcStats->get_result();

  $bestTcByDc = [];
  $tcsById = [];
  while ($row = $tcStatsResult->fetch_assoc()) {
    $dcId = intval($row['dc_member_id'] ?? 0);
    if (!isset($dcsById[$dcId])) continue;

    $totalADs = intval($row['totalAarogyadoots'] ?? 0);
    $activeADs = intval($row['activeAarogyadoots'] ?? 0);
    $todayRegs = intval($row['registrationsToday'] ?? 0);
    $tcTarget = max(0, $totalADs * $targetPerAarogyadoot);
    $tcName = buildFullName($row);

    $dcs[$dcsById[$dcId]]['tcs'][] = [
      'member_id' => intval($row['tc_member_id'] ?? 0),
      'id' => (string)(($row['aarogyadootIdNumber'] ?? null) ?: ('TC' . intval($row['tc_member_id'] ?? 0))),
      'name' => $tcName,
      'phone' => $row['mobileNumber'] ?? null,
      'email' => $row['email'] ?? null,
      'taluka' => $row['taluka'] ?? null,
      'district' => $row['district'] ?? null,
      'state' => $row['state'] ?? null,
      'totalAarogyadoots' => $totalADs,
      'activeAarogyadoots' => $activeADs,
      'inactiveAarogyadoots' => intval($row['inactiveAarogyadoots'] ?? 0),
      'registrationsToday' => $todayRegs,
      'totalRegistrations' => intval($row['totalRegistrations'] ?? 0),
      'target' => $tcTarget,
      'status' => normalizeStatus($row['status'] ?? 'active'),
      'lastActive' => $row['lastActive'] ?? null,
    ];

    if ($tcTarget > 0 && $todayRegs >= $tcTarget) {
      $dcs[$dcsById[$dcId]]['tcTargetAchieved']++;
    }

    if (!isset($bestTcByDc[$dcId]) || $todayRegs > $bestTcByDc[$dcId]['registrationsToday']) {
      $bestTcByDc[$dcId] = [
        'registrationsToday' => $todayRegs,
        'name' => $tcName,
        'taluka' => $row['taluka'] ?? '-',
      ];
    }
  }
  $stmtTcStats->close();

  foreach ($bestTcByDc as $dcId => $best) {
    if (!isset($dcsById[$dcId])) continue;
    $dcs[$dcsById[$dcId]]['topTC'] = $best['name'] ?: '-';
    $dcs[$dcsById[$dcId]]['topTaluka'] = $best['taluka'] ?: '-';
  }

  $adStatsSql = "SELECT
                   dc.member_id AS dc_member_id,
                   ad.member_id AS ad_member_id,
                   COALESCE(SUM(CASE WHEN DATE(u.created_at) = CURDATE() THEN 1 ELSE 0 END), 0) AS registrationsToday
                 FROM member_master dc
                 JOIN member_master tc
                   ON tc.reports_to_role = 'dc'
                  AND tc.reports_to_member_id = dc.member_id
                 JOIN member_master ad
                   ON ad.reports_to_role = 'tc'
                  AND ad.reports_to_member_id = tc.member_id
                 LEFT JOIN user_master u
                   ON u.aarogyadootMemberId = ad.aarogyadootIdNumber
                 WHERE dc.reports_to_role = 'am'
                   AND dc.reports_to_member_id = ?
                 GROUP BY dc.member_id, tc.member_id, ad.member_id";

  $stmtAdStats = $conn->prepare($adStatsSql);
  if (!$stmtAdStats) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (ad stats): ' . $conn->error]);
    exit();
  }
  $stmtAdStats->bind_param("i", $am_member_id);
  $stmtAdStats->execute();
  $adStatsResult = $stmtAdStats->get_result();

  while ($row = $adStatsResult->fetch_assoc()) {
    $dcId = intval($row['dc_member_id'] ?? 0);
    if (!isset($dcsById[$dcId])) continue;
    $tcId = intval($row['tc_member_id'] ?? 0);
    $todayRegs = intval($row['registrationsToday'] ?? 0);
    if (isset($tcsById[$tcId])) {
      $tcRef = $tcsById[$tcId];
      $dcs[$tcRef['dcIndex']]['tcs'][$tcRef['tcIndex']]['aarogyadoots'][] = [
        'member_id' => intval($row['ad_member_id'] ?? 0),
        'id' => (string)(($row['aarogyadootIdNumber'] ?? null) ?: ('AD' . intval($row['ad_member_id'] ?? 0))),
        'name' => buildFullName($row),
        'phone' => $row['mobileNumber'] ?? null,
        'email' => $row['email'] ?? null,
        'taluka' => $row['taluka'] ?? null,
        'district' => $row['district'] ?? null,
        'state' => $row['state'] ?? null,
        'status' => normalizeStatus($row['status'] ?? 'active'),
        'registrationsToday' => $todayRegs,
      ];
    }
    if ($todayRegs >= $targetPerAarogyadoot) {
      $dcs[$dcsById[$dcId]]['adTargetAchieved']++;
    }
  }
  $stmtAdStats->close();

  $weeklySql = "SELECT
                  dc.member_id AS dc_member_id,
                  DATE(u.created_at) AS reg_date,
                  COUNT(u.user_id) AS reg_count
                FROM member_master dc
                JOIN member_master tc
                  ON tc.reports_to_role = 'dc'
                 AND tc.reports_to_member_id = dc.member_id
                JOIN member_master ad
                  ON ad.reports_to_role = 'tc'
                 AND ad.reports_to_member_id = tc.member_id
                JOIN user_master u
                  ON u.aarogyadootMemberId = ad.aarogyadootIdNumber
                WHERE dc.reports_to_role = 'am'
                  AND dc.reports_to_member_id = ?
                  AND u.created_at >= (CURDATE() - INTERVAL 6 DAY)
                GROUP BY dc.member_id, DATE(u.created_at)";

  $stmtWeekly = $conn->prepare($weeklySql);
  if ($stmtWeekly) {
    $stmtWeekly->bind_param("i", $am_member_id);
    $stmtWeekly->execute();
    $weeklyResult = $stmtWeekly->get_result();
    $weeklyTotals = [];
    while ($row = $weeklyResult->fetch_assoc()) {
      $dcId = intval($row['dc_member_id'] ?? 0);
      $weeklyTotals[$dcId] = ($weeklyTotals[$dcId] ?? 0) + intval($row['reg_count'] ?? 0);
    }
    $stmtWeekly->close();

    foreach ($weeklyTotals as $dcId => $sum) {
      if (!isset($dcsById[$dcId])) continue;
      $dcs[$dcsById[$dcId]]['weeklyAvg'] = (int) round($sum / 7);
    }
  }

  $monthlySql = "SELECT
                   dc.member_id AS dc_member_id,
                   COUNT(u.user_id) AS reg_count
                 FROM member_master dc
                 JOIN member_master tc
                   ON tc.reports_to_role = 'dc'
                  AND tc.reports_to_member_id = dc.member_id
                 JOIN member_master ad
                   ON ad.reports_to_role = 'tc'
                  AND ad.reports_to_member_id = tc.member_id
                 JOIN user_master u
                   ON u.aarogyadootMemberId = ad.aarogyadootIdNumber
                 WHERE dc.reports_to_role = 'am'
                   AND dc.reports_to_member_id = ?
                   AND u.created_at >= (CURDATE() - INTERVAL 30 DAY)
                 GROUP BY dc.member_id";

  $stmtMonthly = $conn->prepare($monthlySql);
  if ($stmtMonthly) {
    $stmtMonthly->bind_param("i", $am_member_id);
    $stmtMonthly->execute();
    $monthlyResult = $stmtMonthly->get_result();
    while ($row = $monthlyResult->fetch_assoc()) {
      $dcId = intval($row['dc_member_id'] ?? 0);
      if (!isset($dcsById[$dcId])) continue;
      $dcs[$dcsById[$dcId]]['monthlyAvg'] = intval($row['reg_count'] ?? 0);
    }
    $stmtMonthly->close();
  }

  $streakSql = "SELECT
                  dc.member_id AS dc_member_id,
                  DATE(u.created_at) AS regDate
                FROM member_master dc
                JOIN member_master tc
                  ON tc.reports_to_role = 'dc'
                 AND tc.reports_to_member_id = dc.member_id
                JOIN member_master ad
                  ON ad.reports_to_role = 'tc'
                 AND ad.reports_to_member_id = tc.member_id
                JOIN user_master u
                  ON u.aarogyadootMemberId = ad.aarogyadootIdNumber
                WHERE dc.reports_to_role = 'am'
                  AND dc.reports_to_member_id = ?
                  AND u.created_at >= (CURDATE() - INTERVAL 365 DAY)
                GROUP BY dc.member_id, DATE(u.created_at)
                ORDER BY dc.member_id, regDate DESC";

  $stmtStreak = $conn->prepare($streakSql);
  if ($stmtStreak) {
    $stmtStreak->bind_param("i", $am_member_id);
    $stmtStreak->execute();
    $streakResult = $stmtStreak->get_result();
    $datesByDcId = [];
    while ($row = $streakResult->fetch_assoc()) {
      $dcId = intval($row['dc_member_id'] ?? 0);
      if ($dcId <= 0) continue;
      $datesByDcId[$dcId][] = (string)$row['regDate'];
    }
    $stmtStreak->close();

    foreach ($datesByDcId as $dcId => $dates) {
      if (!isset($dcsById[$dcId])) continue;
      $dcs[$dcsById[$dcId]]['streak'] = calculateStreak($dates);
    }
  }

  foreach ($dcs as &$dcItem) {
    $pending = max(intval($dcItem['inactiveTCs']), intval($dcItem['inactiveAarogyadoots']), intval($dcItem['totalAarogyadoots']) - intval($dcItem['adTargetAchieved']));
    $completed = intval($dcItem['activeTCs']) + intval($dcItem['adTargetAchieved']);
    $dcItem['pendingTasks'] = $pending;
    $dcItem['completedTasks'] = $completed;
  }
  unset($dcItem);

  $actsSql = "SELECT
                u.user_id,
                u.created_at,
                dc.firstName AS dcFirst,
                dc.middleName AS dcMiddle,
                dc.lastName AS dcLast,
                dc.district AS dcDistrict,
                tc.firstName AS tcFirst,
                tc.middleName AS tcMiddle,
                tc.lastName AS tcLast,
                ad.firstName AS adFirst,
                ad.middleName AS adMiddle,
                ad.lastName AS adLast
              FROM user_master u
              JOIN member_master ad
                ON ad.aarogyadootIdNumber = u.aarogyadootMemberId
              JOIN member_master tc
                ON tc.member_id = ad.reports_to_member_id
               AND ad.reports_to_role = 'tc'
              JOIN member_master dc
                ON dc.member_id = tc.reports_to_member_id
               AND tc.reports_to_role = 'dc'
              WHERE dc.reports_to_role = 'am'
                AND dc.reports_to_member_id = ?
              ORDER BY u.created_at DESC
              LIMIT 12";

  $stmtActs = $conn->prepare($actsSql);
  if (!$stmtActs) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (activities): ' . $conn->error]);
    exit();
  }
  $stmtActs->bind_param("i", $am_member_id);
  $stmtActs->execute();
  $actsResult = $stmtActs->get_result();

  $activities = [];
  while ($row = $actsResult->fetch_assoc()) {
    $activities[] = [
      'id' => intval($row['user_id'] ?? 0),
      'dc' => buildFullName([
        'firstName' => $row['dcFirst'] ?? '',
        'middleName' => $row['dcMiddle'] ?? '',
        'lastName' => $row['dcLast'] ?? '',
      ]),
      'district' => $row['dcDistrict'] ?? '',
      'action' => buildFullName([
        'firstName' => $row['adFirst'] ?? '',
        'middleName' => $row['adMiddle'] ?? '',
        'lastName' => $row['adLast'] ?? '',
      ]) . ' registered a new user under ' . buildFullName([
        'firstName' => $row['tcFirst'] ?? '',
        'middleName' => $row['tcMiddle'] ?? '',
        'lastName' => $row['tcLast'] ?? '',
      ]),
      'time' => relTimeFromNow($row['created_at'] ?? null),
      'type' => 'registration',
    ];
  }
  $stmtActs->close();

  $notifications = [];
  $sortedByToday = $dcs;
  usort($sortedByToday, function ($a, $b) {
    return intval($b['registrationsToday']) <=> intval($a['registrationsToday']);
  });

  if (count($sortedByToday) > 0) {
    $top = $sortedByToday[0];
    $notifications[] = [
      'id' => 1,
      'title' => $top['district'] . ' leads the area today',
      'desc' => $top['name'] . ' recorded ' . $top['registrationsToday'] . ' registrations today',
      'time' => $top['lastActive'] ? relTimeFromNow($top['lastActive']) : 'today',
      'type' => 'achievement',
      'read' => false,
    ];
  }

  $needsSupport = array_values(array_filter($dcs, function ($dcItem) {
    return intval($dcItem['pendingTasks']) > 0 || strtolower((string)$dcItem['status']) === 'inactive';
  }));

  if (count($needsSupport) > 0) {
    $dcItem = $needsSupport[0];
    $notifications[] = [
      'id' => 2,
      'title' => $dcItem['district'] . ' needs support',
      'desc' => $dcItem['name'] . ' has ' . $dcItem['pendingTasks'] . ' pending items',
      'time' => $dcItem['lastActive'] ? relTimeFromNow($dcItem['lastActive']) : 'today',
      'type' => 'alert',
      'read' => false,
    ];
  }

  if (count($activities) > 0) {
    $latest = $activities[0];
    $notifications[] = [
      'id' => 3,
      'title' => 'Fresh district activity',
      'desc' => $latest['dc'] . ' (' . $latest['district'] . ') has new registration activity',
      'time' => $latest['time'] ?: 'just now',
      'type' => 'registration',
      'read' => false,
    ];
  }


  $directUsers = [];
  $directUserSql = "SELECT
                      user_id,
                      login_id,
                      firstName,
                      middleName,
                      lastName,
                      mobileNumber,
                      email,
                      aarogyadootCardNumber,
                      aarogyadootUserId,
                      aarogyadootMemberId,
                      paymentStatus,
                      taluka,
                      district,
                      city,
                      state,
                      created_at
                    FROM user_master
                    WHERE LOWER(TRIM(COALESCE(aarogyadootMemberId, ''))) = LOWER(TRIM(?))
                    ORDER BY created_at DESC, user_id DESC
                    LIMIT 100";
  $stmtDirectUsers = $conn->prepare($directUserSql);
  if ($stmtDirectUsers) {
    $amAarogyadootId = (string)($am['aarogyadootIdNumber'] ?: $am['id']);
    $stmtDirectUsers->bind_param("s", $amAarogyadootId);
    $stmtDirectUsers->execute();
    $directUsersResult = $stmtDirectUsers->get_result();
    while ($row = $directUsersResult->fetch_assoc()) {
      $directUsers[] = [
        'user_id' => intval($row['user_id'] ?? 0),
        'login_id' => intval($row['login_id'] ?? 0),
        'name' => buildFullName($row),
        'phone' => $row['mobileNumber'] ?? null,
        'email' => $row['email'] ?? null,
        'cardNumber' => $row['aarogyadootCardNumber'] ?? null,
        'aarogyadootUserId' => $row['aarogyadootUserId'] ?? null,
        'memberId' => $row['aarogyadootMemberId'] ?? null,
        'paymentStatus' => $row['paymentStatus'] ?? null,
        'taluka' => $row['taluka'] ?? null,
        'district' => $row['district'] ?? ($row['city'] ?? null),
        'state' => $row['state'] ?? null,
        'createdAt' => $row['created_at'] ?? null,
        'createdAgo' => relTimeFromNow($row['created_at'] ?? null),
      ];
    }
    $stmtDirectUsers->close();
  }
  echo json_encode([
    'status' => 'success',
    'am' => $am,
    'dcs' => $dcs,
    'activities' => $activities,
    'notifications' => $notifications,
    'directUsers' => $directUsers,
    'targetPerAarogyadoot' => $targetPerAarogyadoot,
  ]);
} catch (Throwable $e) {
  echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}









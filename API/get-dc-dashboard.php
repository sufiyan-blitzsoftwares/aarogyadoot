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
    $diff = $now->getTimestamp() - $dt->getTimestamp();
    if ($diff < 0) $diff = 0;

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

  $dc_member_id = isset($data['member_id']) && $data['member_id'] !== '' ? intval($data['member_id']) : null;
  if ($dc_member_id === null && isset($_GET['member_id']) && $_GET['member_id'] !== '') {
    $dc_member_id = intval($_GET['member_id']);
  }

  if ($dc_member_id === null || $dc_member_id <= 0) {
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

  // 1) DC profile
  $dcSql = "SELECT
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

  $stmtDc = $conn->prepare($dcSql);
  if (!$stmtDc) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (dc): ' . $conn->error]);
    exit();
  }
  $stmtDc->bind_param("i", $dc_member_id);
  $stmtDc->execute();
  $dcResult = $stmtDc->get_result();
  if (!$dcResult || $dcResult->num_rows === 0) {
    echo json_encode(['status' => 'error', 'message' => 'DC not found for this member_id']);
    $stmtDc->close();
    exit();
  }
  $dcRow = $dcResult->fetch_assoc();
  $stmtDc->close();

  $designationKey = strtolower(trim((string)($dcRow['designation'] ?? '')));
  $dc = [
    'id' => ($dcRow['aarogyadootIdNumber'] ?? null) ?: ('DC' . $dc_member_id),
    'name' => buildFullName($dcRow),
    'designation' => $designationMap[$designationKey] ?? ($dcRow['designation'] ?? ''),
    'district' => $dcRow['district'] ?? null,
    'state' => $dcRow['state'] ?? null,
    'phone' => $dcRow['mobileNumber'] ?? null,
    'mobileNumber' => $dcRow['mobileNumber'] ?? null,
    'email' => $dcRow['email'] ?? null,
    'addressLine1' => $dcRow['addressLine1'] ?? null,
    'addressLine2' => $dcRow['addressLine2'] ?? null,
    'city' => $dcRow['city'] ?? null,
    'pinCode' => $dcRow['pinCode'] ?? null,
    'status' => normalizeStatus($dcRow['status'] ?? 'active'),
    'aarogyadootIdNumber' => $dcRow['aarogyadootIdNumber'] ?? null,
    'added_at' => $dcRow['added_at'] ?? null,
  ];

  // 2) TC summary rows under this DC
  $tcSql = "SELECT
              tc.member_id,
              tc.aarogyadootIdNumber,
              tc.firstName,
              tc.middleName,
              tc.lastName,
              tc.mobileNumber,
              tc.email,
              tc.status,
              tc.taluka,
              tc.district,
              tc.state,
              COUNT(DISTINCT ad.member_id) AS totalAarogyadoots,
              COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(ad.status, 'inactive'))) IN ('1','active') THEN 1 ELSE 0 END), 0) AS activeAarogyadoots,
              COALESCE(SUM(CASE WHEN LOWER(TRIM(COALESCE(ad.status, 'inactive'))) IN ('0','inactive') THEN 1 ELSE 0 END), 0) AS inactiveAarogyadoots,
              COUNT(DISTINCT u.user_id) AS totalRegistrations,
              COALESCE(SUM(CASE WHEN DATE(u.created_at) = CURDATE() THEN 1 ELSE 0 END), 0) AS registrationsToday,
              MAX(u.created_at) AS lastActive
            FROM member_master tc
            LEFT JOIN member_master ad
              ON LOWER(TRIM(COALESCE(ad.reports_to_role, ''))) = 'tc'
             AND ad.reports_to_member_id = tc.member_id
            LEFT JOIN user_master u
              ON LOWER(TRIM(COALESCE(u.aarogyadootMemberId, ''))) = LOWER(TRIM(COALESCE(ad.aarogyadootIdNumber, '')))
            WHERE LOWER(TRIM(COALESCE(tc.reports_to_role, ''))) = 'dc'
              AND tc.reports_to_member_id = ?
            GROUP BY tc.member_id
            ORDER BY registrationsToday DESC, totalRegistrations DESC";

  $stmtTcs = $conn->prepare($tcSql);
  if (!$stmtTcs) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (tcs): ' . $conn->error]);
    exit();
  }
  $stmtTcs->bind_param("i", $dc_member_id);
  $stmtTcs->execute();
  $tcsResult = $stmtTcs->get_result();

  $tcs = [];
  $tcsById = [];
  while ($row = $tcsResult->fetch_assoc()) {
    $tcId = intval($row['member_id'] ?? 0);
    $totalADs = intval($row['totalAarogyadoots'] ?? 0);
    $tc = [
      'member_id' => $tcId,
      'id' => (string)(($row['aarogyadootIdNumber'] ?? null) ?: ('TC' . $tcId)),
      'name' => buildFullName($row),
      'phone' => $row['mobileNumber'] ?? null,
      'email' => $row['email'] ?? null,
      'taluka' => $row['taluka'] ?? null,
      'district' => $row['district'] ?? null,
      'state' => $row['state'] ?? null,
      'totalAarogyadoots' => $totalADs,
      'activeAarogyadoots' => intval($row['activeAarogyadoots'] ?? 0),
      'inactiveAarogyadoots' => intval($row['inactiveAarogyadoots'] ?? 0),
      'registrationsToday' => intval($row['registrationsToday'] ?? 0),
      'totalRegistrations' => intval($row['totalRegistrations'] ?? 0),
      'target' => max(0, $totalADs * $targetPerAarogyadoot),
      'targetAchievedADs' => 0,
      'status' => normalizeStatus($row['status'] ?? 'active'),
      'lastActive' => $row['lastActive'] ?? null,
      'streak' => 0,
      'topPerformer' => '-',
      'weeklyAvg' => 0,
      'pendingTasks' => 0,
      'completedTasks' => 0,
    ];
    $tcs[] = $tc;
    $tcsById[$tcId] = count($tcs) - 1;
  }
  $stmtTcs->close();

  // 3) AD-level stats per TC for target and top performer
  $adStatsSql = "SELECT
                   tc.member_id AS tc_member_id,
                   ad.member_id AS ad_member_id,
                   ad.aarogyadootIdNumber AS aarId,
                   ad.firstName,
                   ad.middleName,
                   ad.lastName,
                   COALESCE(SUM(CASE WHEN DATE(u.created_at) = CURDATE() THEN 1 ELSE 0 END), 0) AS registrationsToday
                 FROM member_master tc
                 JOIN member_master ad
                   ON LOWER(TRIM(COALESCE(ad.reports_to_role, ''))) = 'tc'
                  AND ad.reports_to_member_id = tc.member_id
                 LEFT JOIN user_master u
                   ON LOWER(TRIM(COALESCE(u.aarogyadootMemberId, ''))) = LOWER(TRIM(COALESCE(ad.aarogyadootIdNumber, '')))
                 WHERE LOWER(TRIM(COALESCE(tc.reports_to_role, ''))) = 'dc'
                   AND tc.reports_to_member_id = ?
                 GROUP BY tc.member_id, ad.member_id";

  $stmtAdStats = $conn->prepare($adStatsSql);
  if (!$stmtAdStats) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (ad stats): ' . $conn->error]);
    exit();
  }
  $stmtAdStats->bind_param("i", $dc_member_id);
  $stmtAdStats->execute();
  $adStatsResult = $stmtAdStats->get_result();

  $bestPerTc = [];
  while ($row = $adStatsResult->fetch_assoc()) {
    $tcId = intval($row['tc_member_id'] ?? 0);
    if (!isset($tcsById[$tcId])) continue;

    $todayCount = intval($row['registrationsToday'] ?? 0);
    if ($todayCount >= $targetPerAarogyadoot) {
      $tcs[$tcsById[$tcId]]['targetAchievedADs']++;
    }

    if (!isset($bestPerTc[$tcId]) || $todayCount > $bestPerTc[$tcId]['registrationsToday']) {
      $bestPerTc[$tcId] = [
        'registrationsToday' => $todayCount,
        'name' => buildFullName($row),
      ];
    }
  }
  $stmtAdStats->close();

  foreach ($bestPerTc as $tcId => $best) {
    if (!isset($tcsById[$tcId])) continue;
    $tcs[$tcsById[$tcId]]['topPerformer'] = $best['name'] ?: '-';
  }

  // 4) Weekly averages per TC
  $weeklySql = "SELECT
                  tc.member_id AS tc_member_id,
                  DATE(u.created_at) AS reg_date,
                  COUNT(u.user_id) AS reg_count
                FROM member_master tc
                JOIN member_master ad
                  ON LOWER(TRIM(COALESCE(ad.reports_to_role, ''))) = 'tc'
                 AND ad.reports_to_member_id = tc.member_id
                JOIN user_master u
                  ON LOWER(TRIM(COALESCE(u.aarogyadootMemberId, ''))) = LOWER(TRIM(COALESCE(ad.aarogyadootIdNumber, '')))
                WHERE LOWER(TRIM(COALESCE(tc.reports_to_role, ''))) = 'dc'
                  AND tc.reports_to_member_id = ?
                  AND u.created_at >= (CURDATE() - INTERVAL 6 DAY)
                GROUP BY tc.member_id, DATE(u.created_at)";

  $stmtWeekly = $conn->prepare($weeklySql);
  if ($stmtWeekly) {
    $stmtWeekly->bind_param("i", $dc_member_id);
    $stmtWeekly->execute();
    $weeklyResult = $stmtWeekly->get_result();
    $weeklyTotals = [];
    while ($row = $weeklyResult->fetch_assoc()) {
      $tcId = intval($row['tc_member_id'] ?? 0);
      $weeklyTotals[$tcId] = ($weeklyTotals[$tcId] ?? 0) + intval($row['reg_count'] ?? 0);
    }
    $stmtWeekly->close();

    foreach ($weeklyTotals as $tcId => $sum) {
      if (!isset($tcsById[$tcId])) continue;
      $tcs[$tcsById[$tcId]]['weeklyAvg'] = (int) round($sum / 7);
    }
  }

  // 5) TC streaks based on consecutive registration dates
  $streakSql = "SELECT
                  tc.member_id AS tc_member_id,
                  DATE(u.created_at) AS regDate
                FROM member_master tc
                JOIN member_master ad
                  ON LOWER(TRIM(COALESCE(ad.reports_to_role, ''))) = 'tc'
                 AND ad.reports_to_member_id = tc.member_id
                JOIN user_master u
                  ON LOWER(TRIM(COALESCE(u.aarogyadootMemberId, ''))) = LOWER(TRIM(COALESCE(ad.aarogyadootIdNumber, '')))
                WHERE LOWER(TRIM(COALESCE(tc.reports_to_role, ''))) = 'dc'
                  AND tc.reports_to_member_id = ?
                  AND u.created_at >= (CURDATE() - INTERVAL 365 DAY)
                GROUP BY tc.member_id, DATE(u.created_at)
                ORDER BY tc.member_id, regDate DESC";

  $stmtStreak = $conn->prepare($streakSql);
  if ($stmtStreak) {
    $stmtStreak->bind_param("i", $dc_member_id);
    $stmtStreak->execute();
    $streakResult = $stmtStreak->get_result();
    $datesByTcId = [];
    while ($row = $streakResult->fetch_assoc()) {
      $tcId = intval($row['tc_member_id'] ?? 0);
      if ($tcId <= 0) continue;
      $datesByTcId[$tcId][] = (string)$row['regDate'];
    }
    $stmtStreak->close();

    foreach ($datesByTcId as $tcId => $dates) {
      if (!isset($tcsById[$tcId])) continue;
      $tcs[$tcsById[$tcId]]['streak'] = calculateStreak($dates);
    }
  }

  // Final inferred task metrics
  foreach ($tcs as &$tc) {
    $pending = max(intval($tc['inactiveAarogyadoots']), intval($tc['totalAarogyadoots']) - intval($tc['targetAchievedADs']));
    $completed = intval($tc['targetAchievedADs']) + max(0, intval($tc['activeAarogyadoots']) - intval($tc['inactiveAarogyadoots']));
    $tc['pendingTasks'] = $pending;
    $tc['completedTasks'] = $completed;
  }
  unset($tc);

  // 6) Activities for DC feed
  $actsSql = "SELECT
                u.user_id,
                u.created_at,
                tc.firstName AS tcFirst,
                tc.middleName AS tcMiddle,
                tc.lastName AS tcLast,
                tc.taluka AS tcTaluka,
                ad.firstName AS adFirst,
                ad.middleName AS adMiddle,
                ad.lastName AS adLast
              FROM user_master u
              JOIN member_master ad
                ON LOWER(TRIM(COALESCE(ad.aarogyadootIdNumber, ''))) = LOWER(TRIM(COALESCE(u.aarogyadootMemberId, '')))
              JOIN member_master tc
                ON tc.member_id = ad.reports_to_member_id
               AND LOWER(TRIM(COALESCE(ad.reports_to_role, ''))) = 'tc'
              WHERE LOWER(TRIM(COALESCE(tc.reports_to_role, ''))) = 'dc'
                AND tc.reports_to_member_id = ?
              ORDER BY u.created_at DESC
              LIMIT 12";

  $stmtActs = $conn->prepare($actsSql);
  if (!$stmtActs) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (activities): ' . $conn->error]);
    exit();
  }
  $stmtActs->bind_param("i", $dc_member_id);
  $stmtActs->execute();
  $actsResult = $stmtActs->get_result();

  $activities = [];
  while ($row = $actsResult->fetch_assoc()) {
    $activities[] = [
      'id' => intval($row['user_id'] ?? 0),
      'tc' => buildFullName([
        'firstName' => $row['tcFirst'] ?? '',
        'middleName' => $row['tcMiddle'] ?? '',
        'lastName' => $row['tcLast'] ?? '',
      ]),
      'taluka' => $row['tcTaluka'] ?? '',
      'action' => buildFullName([
        'firstName' => $row['adFirst'] ?? '',
        'middleName' => $row['adMiddle'] ?? '',
        'lastName' => $row['adLast'] ?? '',
      ]) . ' registered a new user',
      'time' => relTimeFromNow($row['created_at'] ?? null),
      'type' => 'registration',
    ];
  }
  $stmtActs->close();

  // 7) Notifications derived from current data
  $notifications = [];

  $sortedByToday = $tcs;
  usort($sortedByToday, function ($a, $b) {
    return intval($b['registrationsToday']) <=> intval($a['registrationsToday']);
  });

  if (count($sortedByToday) > 0) {
    $top = $sortedByToday[0];
    $notifications[] = [
      'id' => 1,
      'title' => $top['name'] . ' hit ' . $top['registrationsToday'] . ' registrations!',
      'desc' => ($top['taluka'] ?: 'Their') . ' taluka is leading the district today',
      'time' => $top['lastActive'] ? relTimeFromNow($top['lastActive']) : 'today',
      'type' => 'achievement',
      'read' => false,
    ];
  }

  $needsSupport = array_values(array_filter($tcs, function ($tc) {
    return intval($tc['pendingTasks']) > 0 || strtolower((string)$tc['status']) === 'inactive';
  }));

  if (count($needsSupport) > 0) {
    $tc = $needsSupport[0];
    $notifications[] = [
      'id' => 2,
      'title' => $tc['name'] . ' needs support',
      'desc' => ($tc['taluka'] ?: 'This taluka') . ' has ' . $tc['pendingTasks'] . ' pending items',
      'time' => $tc['lastActive'] ? relTimeFromNow($tc['lastActive']) : 'today',
      'type' => 'alert',
      'read' => false,
    ];
  }

  if (count($activities) > 0) {
    $latest = $activities[0];
    $notifications[] = [
      'id' => 3,
      'title' => 'New registration activity',
      'desc' => $latest['tc'] . ' (' . $latest['taluka'] . ') has fresh registration activity',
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
    $dcAarogyadootId = (string)($dc['aarogyadootIdNumber'] ?: $dc['id']);
    $stmtDirectUsers->bind_param("s", $dcAarogyadootId);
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
    'dc' => $dc,
    'tcs' => $tcs,
    'activities' => $activities,
    'notifications' => $notifications,
    'directUsers' => $directUsers,
    'targetPerAarogyadoot' => $targetPerAarogyadoot,
  ]);
} catch (Throwable $e) {
  echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}








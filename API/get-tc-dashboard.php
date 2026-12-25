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

try {
  $rawInput = file_get_contents("php://input");
  $data = $rawInput ? (json_decode($rawInput, true) ?? []) : [];
  $data = is_array($data) ? $data : [];

  $tc_member_id = isset($data['member_id']) && $data['member_id'] !== '' ? intval($data['member_id']) : null;
  if ($tc_member_id === null && isset($_GET['member_id']) && $_GET['member_id'] !== '') {
    $tc_member_id = intval($_GET['member_id']);
  }

  if ($tc_member_id === null || $tc_member_id <= 0) {
    echo json_encode(['status' => 'error', 'message' => 'member_id is required']);
    exit();
  }

  // Daily target isn't stored in current tables; keep it configurable.
  // You can pass `target` from frontend/admin later; default = 8 to match your UI.
  $targetPerAarogyadoot = isset($data['target']) && $data['target'] !== '' ? intval($data['target']) : 8;

  // =========================
  // 1) TC Profile
  // =========================
  $tcSql = "SELECT 
              member_id,
              aarogyadootIdNumber,
              firstName,
              middleName,
              lastName,
              designation,
              taluka,
              district,
              mobileNumber,
              email
            FROM member_master
            WHERE member_id = ?
            LIMIT 1";

  $stmt = $conn->prepare($tcSql);
  if (!$stmt) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed: ' . $conn->error]);
    exit();
  }
  $stmt->bind_param("i", $tc_member_id);
  $stmt->execute();
  $tcResult = $stmt->get_result();
  if (!$tcResult || $tcResult->num_rows === 0) {
    echo json_encode(['status' => 'error', 'message' => 'TC not found for this member_id']);
    $stmt->close();
    exit();
  }
  $tcRow = $tcResult->fetch_assoc();

  $designationKey = strtolower(trim((string)($tcRow['designation'] ?? '')));
  $designationMap = [
    'cmd' => 'Chief Managing Director',
    'md' => 'Managing Director',
    'tl' => 'Team Leader',
    'tc' => 'Taluka Coordinator',
    'dc' => 'District Coordinator',
    'am' => 'Area Manager',
    'aarogyadoot' => 'AarogyaDoot Member',
  ];
  $tcDesignation = $designationMap[$designationKey] ?? ($tcRow['designation'] ?? '');

  $tc = [
    'id' => ($tcRow['aarogyadootIdNumber'] ?? null) ?: ('TC' . $tc_member_id),
    'name' => buildFullName($tcRow),
    'designation' => $tcDesignation,
    'taluka' => $tcRow['taluka'] ?? null,
    'district' => $tcRow['district'] ?? null,
    'phone' => $tcRow['mobileNumber'] ?? null,
    'email' => $tcRow['email'] ?? null,
  ];
  $stmt->close();

  // =========================
  // 2) Aarogyadoots under TC + counts
  // =========================
  // notes:
  // - reports_to_role='tc' and reports_to_member_id=tc_member_id
  // - registrations are from user_master.created_at
  // - user_master join key = user_master.aarogyadootMemberId = member_master.aarogyadootIdNumber
  $adsSql = "SELECT
                m.member_id,
                m.aarogyadootIdNumber,
                m.firstName,
                m.middleName,
                m.lastName,
                m.mobileNumber,
                m.email,
                m.status,
                m.addressLine1,
                m.city,
                m.taluka,
                m.district,
                COALESCE(COUNT(u.user_id), 0) AS totalRegistrations,
                COALESCE(SUM(CASE WHEN DATE(u.created_at) = CURDATE() THEN 1 ELSE 0 END), 0) AS registrationsToday,
                MAX(u.created_at) AS lastActive,
                MAX(CASE WHEN DATE(u.created_at) = CURDATE() THEN u.created_at ELSE NULL END) AS lastActiveToday
              FROM member_master m
              LEFT JOIN user_master u
                ON u.aarogyadootMemberId = m.aarogyadootIdNumber
              WHERE m.reports_to_role = 'tc'
                AND m.reports_to_member_id = ?
              GROUP BY m.member_id
              ORDER BY registrationsToday DESC, totalRegistrations DESC";

  $stmtAds = $conn->prepare($adsSql);
  if (!$stmtAds) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (ads): ' . $conn->error]);
    exit();
  }
  $stmtAds->bind_param("i", $tc_member_id);
  $stmtAds->execute();
  $adsResult = $stmtAds->get_result();

  $ads = [];

  while ($row = $adsResult->fetch_assoc()) {
    $aarId = (string)($row['aarogyadootIdNumber'] ?? '');
    $name = buildFullName($row);

    // "village" in your UI -> best available mapping from DB
    // If you want a different mapping, tell me (addressLine1 vs taluka vs city).
    $village = $row['addressLine1'] ?? ($row['taluka'] ?? ($row['city'] ?? ''));

    $rawStatus = $row['status'] ?? null;
    $rawStatusStr = strtolower(trim((string)$rawStatus));
    if ($rawStatusStr === '1' || $rawStatusStr === 'active') $statusLabel = 'active';
    else if ($rawStatusStr === '0' || $rawStatusStr === 'inactive') $statusLabel = 'inactive';
    else $statusLabel = ($rawStatusStr !== '' ? $rawStatusStr : 'inactive');

    $ad = [
      'id' => $aarId ?: (string)('AD' . ($row['member_id'] ?? '')),
      'name' => $name,
      'phone' => $row['mobileNumber'] ?? null,
      'village' => $village,
      'registrationsToday' => intval($row['registrationsToday'] ?? 0),
      'totalRegistrations' => intval($row['totalRegistrations'] ?? 0),
      'status' => $statusLabel,
      'lastActive' => $row['lastActive'] ?? null,
      'target' => $targetPerAarogyadoot,
      'streak' => 0, // computed next
    ];

    $ads[] = $ad;
  }
  $stmtAds->close();

  // =========================
  // 3) Streak (consecutive registration days ending at lastActive date)
  // =========================
  // We compute streak from the last 90 days to keep it fast.
  // streak = number of consecutive dates (with at least 1 registration) ending at the latest registration date.
  $streakSql = "SELECT
                  u.aarogyadootMemberId AS aarId,
                  DATE(u.created_at) AS regDate
                FROM user_master u
                JOIN member_master m
                  ON m.aarogyadootIdNumber = u.aarogyadootMemberId
                WHERE m.reports_to_role = 'tc'
                  AND m.reports_to_member_id = ?
                  AND u.created_at >= (CURDATE() - INTERVAL 365 DAY)
                GROUP BY u.aarogyadootMemberId, DATE(u.created_at)
                ORDER BY u.aarogyadootMemberId, regDate DESC";

  $stmtStreak = $conn->prepare($streakSql);
  if (!$stmtStreak) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (streak): ' . $conn->error]);
    exit();
  }
  $stmtStreak->bind_param("i", $tc_member_id);
  $stmtStreak->execute();
  $streakResult = $stmtStreak->get_result();

  $datesByAarId = [];
  while ($row = $streakResult->fetch_assoc()) {
    $aarId = (string)($row['aarId'] ?? '');
    if ($aarId === '') continue;
    $datesByAarId[$aarId][] = (string)$row['regDate'];
  }
  $stmtStreak->close();

  // Convert ads to map so we can update streak quickly
  $adsMap = [];
  foreach ($ads as $idx => $ad) {
    $adsMap[(string)$ad['id']] = &$ads[$idx];
  }

  foreach ($datesByAarId as $aarId => $dates) {
    if (!isset($adsMap[$aarId])) continue;
    if (!$dates || count($dates) === 0) {
      $adsMap[$aarId]['streak'] = 0;
      continue;
    }

    $dateSet = array_flip($dates); // O(1) lookup
    // latest date = first element (ORDER BY regDate DESC)
    $current = new DateTime($dates[0]);
    $streak = 1;
    while (true) {
      $next = clone $current;
      $next->modify('-1 day');
      $nextStr = $next->format('Y-m-d');
      if (isset($dateSet[$nextStr])) {
        $streak++;
        $current = $next;
      } else {
        break;
      }
    }
    $adsMap[$aarId]['streak'] = intval($streak);
  }

  // =========================
  // 4) Activities + Notifications (lightweight, from registration/events)
  // =========================
  // Last activities from user_master
  $actsSql = "SELECT
                u.user_id,
                u.firstName AS userFirst,
                u.lastName AS userLast,
                u.aarogyadootMemberId AS aarId,
                u.created_at,
                m.firstName AS aarFirst,
                m.lastName AS aarLast
              FROM user_master u
              JOIN member_master m ON m.aarogyadootIdNumber = u.aarogyadootMemberId
              WHERE m.reports_to_role = 'tc'
                AND m.reports_to_member_id = ?
              ORDER BY u.created_at DESC
              LIMIT 10";

  $stmtActs = $conn->prepare($actsSql);
  if (!$stmtActs) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (activities): ' . $conn->error]);
    exit();
  }
  $stmtActs->bind_param("i", $tc_member_id);
  $stmtActs->execute();
  $actsResult = $stmtActs->get_result();

  $activities = [];
  while ($row = $actsResult->fetch_assoc()) {
    $userName = trim((string)($row['userFirst'] ?? '') . ' ' . (string)($row['userLast'] ?? ''));
    $aarName = trim((string)($row['aarFirst'] ?? '') . ' ' . (string)($row['aarLast'] ?? ''));

    $activities[] = [
      'id' => intval($row['user_id'] ?? 0),
      'aarogyadoot' => $aarName,
      'action' => 'Registered new user',
      'user' => $userName || '-',
      'time' => relTimeFromNow($row['created_at'] ?? null),
      'type' => 'registration',
    ];
  }
  $stmtActs->close();

  // Notifications: achieved targets + inactive members + latest registration
  $notifications = [];

  $achieved = [];
  foreach ($ads as $ad) {
    if (intval($ad['registrationsToday']) >= intval($ad['target']) && strtolower((string)$ad['status']) === 'active') {
      $achieved[] = $ad;
    }
  }
  usort($achieved, function ($a, $b) {
    return intval($b['registrationsToday']) <=> intval($a['registrationsToday']);
  });

  $inactive = [];
  foreach ($ads as $ad) {
    if (strtolower((string)$ad['status']) === 'inactive') $inactive[] = $ad;
  }

  if (count($achieved) > 0) {
    $top = $achieved[0];
    $notifications[] = [
      'id' => 1,
      'title' => $top['name'] . ' achieved target!',
      'desc' => $top['registrationsToday'] . '/' . $top['target'] . ' registrations completed today',
      'time' => $top['lastActive'] ? relTimeFromNow($top['lastActive']) : 'today',
      'type' => 'achievement',
      'read' => false,
    ];
  }

  if (count($inactive) > 0) {
    $topIn = $inactive[0];
    $notifications[] = [
      'id' => 2,
      'title' => $topIn['name'] . ' went inactive',
      'desc' => 'No recent registrations recorded',
      'time' => $topIn['lastActive'] ? relTimeFromNow($topIn['lastActive']) : 'today',
      'type' => 'alert',
      'read' => false,
    ];
  }

  if (count($activities) > 0 && count($notifications) < 3) {
    $latest = $activities[0];
    $notifications[] = [
      'id' => 3,
      'title' => 'New user registered',
      'desc' => $latest['aarogyadoot'] . ' registered a new user',
      'time' => $latest['time'] ?: 'just now',
      'type' => 'registration',
      'read' => false,
    ];
  }

  // =========================
  // 5) Users created under this TC
  // =========================
  // Direct TC-created users are linked by saving the TC's own
  // aarogyadoot/member ID into user_master.aarogyadootMemberId.
  // This list should therefore only show records that match the logged-in TC ID.
  $tcOwnAarogyadootId = trim((string)($tcRow['aarogyadootIdNumber'] ?? ''));
  $createdUsersSql = "SELECT
                        u.user_id,
                        u.firstName,
                        u.middleName,
                        u.lastName,
                        u.mobileNumber,
                        u.email,
                        u.addressLine1,
                        u.city,
                        u.taluka,
                        u.district,
                        u.state,
                        u.created_at,
                        u.aarogyadootCardNumber,
                        u.aarogyadootMemberId,
                        m.firstName AS aarFirst,
                        m.middleName AS aarMiddle,
                        m.lastName AS aarLast
                      FROM user_master u
                      LEFT JOIN member_master m
                        ON m.aarogyadootIdNumber = u.aarogyadootMemberId
                      WHERE u.aarogyadootMemberId = ?
                      ORDER BY u.created_at DESC, u.user_id DESC";

  $stmtCreatedUsers = $conn->prepare($createdUsersSql);
  if (!$stmtCreatedUsers) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed (created users): ' . $conn->error]);
    exit();
  }
  $stmtCreatedUsers->bind_param("s", $tcOwnAarogyadootId);
  $stmtCreatedUsers->execute();
  $createdUsersResult = $stmtCreatedUsers->get_result();

  $createdUsers = [];
  while ($row = $createdUsersResult->fetch_assoc()) {
    $locationParts = array_filter([
      trim((string)($row['addressLine1'] ?? '')),
      trim((string)($row['taluka'] ?? '')),
      trim((string)($row['district'] ?? '')),
      trim((string)($row['state'] ?? '')),
    ], function ($value) {
      return $value !== '';
    });

    $createdUsers[] = [
      'id' => intval($row['user_id'] ?? 0),
      'name' => buildFullName($row),
      'mobile' => $row['mobileNumber'] ?? '',
      'email' => $row['email'] ?? '',
      'aarogyadootUserId' => $row['aarogyadootCardNumber'] ?? '',
      'aarogyadootMemberId' => $row['aarogyadootMemberId'] ?? '',
      'aarogyadootName' => buildFullName([
        'firstName' => $row['aarFirst'] ?? '',
        'middleName' => $row['aarMiddle'] ?? '',
        'lastName' => $row['aarLast'] ?? '',
      ]),
      'location' => count($locationParts) ? implode(', ', $locationParts) : '',
      'createdAt' => $row['created_at'] ?? null,
      'createdAtLabel' => relTimeFromNow($row['created_at'] ?? null),
    ];
  }
  $stmtCreatedUsers->close();

  // Ensure there is always an array
  if (!is_array($notifications)) $notifications = [];
  if (!is_array($activities)) $activities = [];
  if (!is_array($createdUsers)) $createdUsers = [];

  echo json_encode([
    'status' => 'success',
    'tc' => $tc,
    'aarogyadoots' => $ads,
    'activities' => $activities,
    'notifications' => $notifications,
    'createdUsers' => $createdUsers,
    'targetPerAarogyadoot' => $targetPerAarogyadoot,
  ]);
} catch (Throwable $e) {
  echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}

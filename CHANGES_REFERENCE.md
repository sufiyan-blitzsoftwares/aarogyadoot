# Implementation Changes Reference

This document lists all changes made in this project. Use it to find and edit any part.

---

## 1. Member login – return member ID and aarogyadoot ID

**File:** `API/login.php`

**What:** When a member logs in, the response now explicitly includes `member_id` and `aarogyadootIdNumber` in `extraDetails` so the member panel can auto-fill “Member ID” and filter “My Created Users”.

**Where to edit:** Search for `extraDetails['member_id']` or `aarogyadootIdNumber` in the member login block.

```php
// In the block: elseif ($user['userRole'] == 'member')
$memberRow = $memberResult->fetch_assoc();
$response['user']['extraDetails'] = $memberRow;
$response['user']['extraDetails']['member_id'] = $memberRow['member_id'] ?? null;
$response['user']['extraDetails']['aarogyadootIdNumber'] = $memberRow['aarogyadootIdNumber'] ?? '';
```

---

## 2. Member panel – use member_id for “My Created Users” list

**File:** `src/views/Member/UserCounts.js`

**What:** For role `member`, the list of created users is filtered by numeric `member_id` from login (not `login_id`). Added `loggedInMemberId` and use it when calling the API.

**Where to edit:** Search for `loggedInMemberId` and the `memberId = loggedInMemberId` line inside `fetchData`.

```javascript
const loggedInMemberId = userInfo.extraDetails?.member_id ?? loggedInUserId
// ...
} else if (userRole === 'member' && loggedInMemberId) {
  memberId = loggedInMemberId
```

---

## 3. Create User form – Member ID auto-filled and not editable for member

**File:** `src/layout/UserFields.js`

**What:** When a member creates a user, the “Member ID No.” field is auto-filled from the logged-in member and is read-only and disabled. Member cannot change it. On submit, the value sent is always the logged-in member’s ID.

**Where to edit:**  
- Search for `aarogyadootMemberId` and the input with `readOnly` / `disabled`.  
- In `handleChange`, search for `name === 'aarogyadootMemberId'`.  
- In `handleSubmit`, search for `fd.set('aarogyadootMemberId', loggedInMemberCode)`.

```javascript
// handleChange – block member from editing Member ID
if (userInfo?.userRole === 'member' && name === 'aarogyadootMemberId') return

// Input: value from loggedInMemberCode when member, readOnly and disabled
value={userInfo?.userRole === 'member' ? (loggedInMemberCode || ...) : formData.aarogyadootMemberId}
readOnly={userInfo?.userRole === 'member'}
disabled={userInfo?.userRole === 'member'}

// Submit – force member ID when member
if (userInfo?.userRole === 'member') {
  fd.set('aarogyadootMemberId', loggedInMemberCode)
}
```

---

## 4. Member panel API – “My Created Users” data and error handling

**File:** `API/get-user-member-counts.php`

**What:**  
- Request body parsing made safe when empty or invalid JSON.  
- WHERE uses `u.aarogyadootMemberId` (no reference to `u.aarogyadootIdNumber`).  
- SELECT uses `u.aarogyadootMemberId` and user fields (firstName, lastName, addressLine1, city, state, etc.).  
- On DB error, returns JSON `{ status: 'error', message: '...' }`.  
- When no rows, returns `{ status: 'success', data: [] }` so the UI shows empty state instead of “Error fetching data”.

**Where to edit:** Top of file (body parsing), `$whereClause`, the `SELECT` list, and the block that checks `$result === false` and builds the JSON response.

```php
// Safe body parsing
$rawInput = file_get_contents("php://input");
$data = $rawInput ? (json_decode($rawInput, true) ?? []) : [];
$data = is_array($data) ? $data : [];

// WHERE uses aarogyadootMemberId
$whereClause = "u.aarogyadootMemberId IS NOT NULL AND TRIM(u.aarogyadootMemberId) != '' AND m.aarogyadootIdNumber IS NOT NULL";

// SELECT includes u.aarogyadootMemberId (not u.aarogyadootIdNumber), plus u.firstName, u.lastName, u.addressLine1, u.city, u.state

// On query failure
if ($result === false) {
  echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $conn->error]);
  ...
}
// No rows → success with empty array
echo json_encode(['status' => 'success', 'data' => []]);
```

---

## 5. Admin Manage Users – show Member ID or “NO”

**File:** `API/get-users.php`

**What:** In the admin user list, “Member ID” shows the member’s ID when the user was created by a member, otherwise “NO”. Removed the incorrect `LEFT JOIN member_master` and compute `memberCode` from `user_master.aarogyadootMemberId` only.

**Where to edit:** Search for `memberCode` and the main `SELECT ... FROM user_master u`.

```php
COALESCE(NULLIF(TRIM(u.aarogyadootMemberId), ''), 'NO') AS memberCode
// ...
FROM user_master u
INNER JOIN login_master l ON l.login_id = u.login_id
// (no LEFT JOIN member_master)
```

---

## Quick file list

| File | Purpose of change |
|------|--------------------|
| `API/login.php` | Member login returns `member_id` and `aarogyadootIdNumber` in `extraDetails`. |
| `src/views/Member/UserCounts.js` | Use `member_id` for member’s “My Created Users” list. |
| `src/layout/UserFields.js` | Member ID auto-filled, read-only/disabled for member; submit uses logged-in member ID. |
| `API/get-user-member-counts.php` | Correct columns, safe parsing, proper error/empty responses. |
| `API/get-users.php` | Admin list shows member ID from `aarogyadootMemberId` or “NO”. |

All of the above are already applied and saved in your project directory. Edit these files directly to change the behavior; this document is your reference for what was done and where.

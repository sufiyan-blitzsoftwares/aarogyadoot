# Architecture & Data Flow Diagrams

## 1. Authentication Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     LOGIN PROCESS                                │
└─────────────────────────────────────────────────────────────────┘

USER INPUT (Login.jsx)
    │
    ├─ Username (mobile) + Password
    │
    ▼
POST /api/login.php
    │
    ├─ Query: login_master table
    │
    ▼
AUTHENTICATION CHECK
    │
    ├─ Password Match? ✓
    │
    ▼
FETCH ROLE DETAILS
    │
    ├─ IF role='user'   → Fetch from user_master
    ├─ IF role='vendor' → Fetch from vendor_master
    ├─ IF role='admin'  → Return basic info
    │
    ▼
RESPONSE
    │
    ├─ user: { login_id, userRole, extraDetails }
    ├─ token: ${password} ⚠️ SECURITY ISSUE
    │
    ▼
STORE IN BROWSER
    │
    ├─ localStorage.userInfo  = {userData}
    ├─ localStorage.authToken = {token}
    │
    ▼
REDIRECT BASED ON ROLE
    │
    ├─ role='admin'  → /dashboard
    ├─ role='vendor' → /vendor/dashboard
    ├─ role='user'   → /user/dashboard
    └─ Default       → /user/dashboard
```

## 2. Route Authorization Flow

```
┌────────────────────────────────────────────────────────────────┐
│                  ROUTE REQUEST HANDLING                         │
└────────────────────────────────────────────────────────────────┘

BROWSER ROUTE REQUEST
    │
    ▼
App.js Router
    │
    ├─ status = 'locked' ?
    │  └─ SHOW: Loading Screen / LockUnlock
    │
    ├─ status = 'unlocked' ✓
    │  │
    │  ├─ userInfo exists in localStorage ?
    │  │
    │  ├─ YES ✓
    │  │  │
    │  │  ├─ Get userRole from userInfo
    │  │  │
    │  │  ├─ userRole = 'admin' ?
    │  │  │  └─ SHOW: AdminUser Routes
    │  │  │     ├─ /
    │  │  │     ├─ /manage-users
    │  │  │     ├─ /manage-vendors
    │  │  │     ├─ /manage-members
    │  │  │     └─ /member-users-count/:id
    │  │  │
    │  │  ├─ userRole = 'vendor' ?
    │  │  │  └─ SHOW: VendorUser Routes
    │  │  │     ├─ /
    │  │  │     ├─ /edit-profile
    │  │  │     ├─ /manage-enquiries
    │  │  │     └─ /closed-enquiries
    │  │  │
    │  │  ├─ userRole = 'user' OR 'member' ?
    │  │  │  └─ SHOW: AdminUser Routes (limited)
    │  │  │     ├─ /
    │  │  │     └─ /edit-profile
    │  │  │
    │  │  └─ All roles can access:
    │  │     ├─ /privacy-policy
    │  │     └─ /vendor/* (category routes)
    │  │
    │  ├─ NO ✗
    │  │  └─ SHOW: Login/Register/Landing
    │  │     ├─ /login
    │  │     ├─ /register
    │  │     ├─ /
    │  │     └─ /privacy-policy
    │
    └─ Unknown route
       └─ SHOW: 404 Page
```

## 3. Role-Based Access Control Matrix

```
┌──────────────┬──────────┬──────────┬──────────┬──────────┬──────────┐
│ Route        │ Admin    │ Vendor   │ User     │ Member   │ Public   │
├──────────────┼──────────┼──────────┼──────────┼──────────┼──────────┤
│ /login       │ ✗        │ ✗        │ ✗        │ ✗        │ ✓        │
│ /register    │ ✗        │ ✗        │ ✗        │ ✗        │ ✓        │
│ /            │ ✓ Admin  │ ✓ Vendor │ ✓ Home   │ ✓ Home   │ Landing  │
│ /dashboard   │ ✓ Admin  │ ✗        │ ✗        │ ✗        │ ✗        │
│ /manage-*    │ ✓        │ ✗        │ ✗        │ ✗        │ ✗        │
│ /edit-profile│ ✗        │ ✓        │ ✓        │ ✗        │ ✗        │
│ /manage-enq  │ ✗        │ ✓        │ ✗        │ ✗        │ ✗        │
│ /member-dash │ ✗        │ ✗        │ ✗        │ ✓        │ ✗        │
│ /member-usr  │ ✓        │ ✗        │ ✗        │ ✗        │ ✗        │
│ /privacy-pol │ ✓        │ ✓        │ ✓        │ ✓        │ ✓        │
│ /vendor/*    │ ✓        │ ✓        │ ✓        │ ✓        │ ✗        │
└──────────────┴──────────┴──────────┴──────────┴──────────┴──────────┘

Legend: ✓ = Allowed  |  ✗ = Blocked  |  () = Shown Component
```

## 4. Component Hierarchy & Role Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                        App.js                                    │
│                    (Main Router)                                 │
└──────────────────────┬──────────────────────────────────────────┘
                       │
                       ├─ Status Check (lock-unlock.php)
                       │
                       ├─ IF locked:
                       │  └─ LockUnlock Component
                       │
                       └─ IF unlocked:
                          │
                          ├─ User logged in?
                          │
                          ├─ YES → Check userRole
                          │  │
                          │  ├─ role='admin'
                          │  │  │
                          │  │  └─ AdminUser (Container)
                          │  │     ├─ AdminDashboard
                          │  │     ├─ AdminManageUsers
                          │  │     ├─ AdminManageVendors
                          │  │     ├─ AdminManageMembers
                          │  │     └─ [page prop routing]
                          │  │
                          │  ├─ role='vendor'
                          │  │  │
                          │  │  └─ VendorUser (Container)
                          │  │     ├─ VendorDashboard
                          │  │     ├─ VendorEditProfile
                          │  │     └─ VendorManageEnquiries
                          │  │
                          │  └─ role='user' or 'member'
                          │     │
                          │     └─ AdminUser (Container - limited routes)
                          │        └─ Home / Edit Profile
                          │
                          └─ NO → Show auth pages
                             ├─ Login
                             ├─ Register
                             └─ Landingpage
```

## 5. Database & API Interaction

```
┌─────────────────────────────────────────────────────────────────┐
│                   DATABASE STRUCTURE                             │
└─────────────────────────────────────────────────────────────────┘

login_master
├─ login_id (PK)
├─ mobileNumber (unique)
├─ email
├─ password (⚠️ stored as token)
└─ userRole ← KEY FIELD
   ├─ 'admin'
   ├─ 'vendor'
   ├─ 'user'
   └─ 'member'
       │
       ├─ user_master (FK: login_id)
       │  ├─ user_id (PK)
       │  ├─ firstName, lastName
       │  ├─ mobileNumber
       │  ├─ email
       │  ├─ aarogyadootCardNumber
       │  ├─ address details
       │  ├─ taluka, district, state
       │  └─ userRole (duplicate for reference)
       │
       └─ vendor_master (FK: login_id)
          ├─ vendor_id (PK)
          ├─ vendorName
          ├─ mobileNumber
          ├─ vendorType
          ├─ address details
          └─ userRole (duplicate for reference)

vendor_service_master
├─ service_id (PK)
├─ vendor_id (FK)
├─ serviceName
├─ description
└─ serviceType

[Other tables for appointments, enquiries, members, etc.]

┌─────────────────────────────────────────────────────────────────┐
│                    API ENDPOINTS FLOW                            │
└─────────────────────────────────────────────────────────────────┘

AUTHENTICATION
  POST /login.php
    ├─ Input: mobileNumber, password
    ├─ Process: Compare password, fetch role details
    └─ Output: { success, user{userRole, extraDetails}, token }

REGISTRATION
  POST /register-user.php → role='user'
  POST /register-vendor.php → role='vendor'

DASHBOARDS
  GET /admin/dashboard-counts.php
    ├─ Counts: users, vendors, members by role
    └─ Used by: AdminDashboard component

  GET /vendor/dashboard-counts.php?vendorId=X
    ├─ Counts: enquiries (active/closed), services
    └─ Used by: VendorDashboard component

DATA FETCHING
  GET /get-users.php
  GET /get-vendors.php
  GET /get-users-vendors.php
  GET /get-vendor-services.php
  GET /get-vendors-by-service-type.php

SYSTEM CONTROL
  GET /lock-unlock.php?action=status
    └─ Returns: { status: 'locked' | 'unlocked' }
```

## 6. Component Communication Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                 STATE & DATA FLOW                                │
└─────────────────────────────────────────────────────────────────┘

Redux Store (src/store.js)
├─ sidebarShow (boolean)
└─ theme (string)
   │
   └─ Used by: AppSidebar, various UI components

localStorage (Browser)
├─ 'userInfo'
│  ├─ login_id
│  ├─ userRole ← CRITICAL
│  ├─ extraDetails (from user_master or vendor_master)
│  └─ Used by: Every protected component
│
├─ 'authToken'
│  ├─ Value: password (⚠️ ISSUE)
│  └─ Used by: API Authorization header
│
└─ Other app settings

Component Props Flow
├─ App.js
│  └─ userInfo prop → All routes
│     ├─ AdminUser (page prop for routing)
│     ├─ VendorUser (page prop for routing)
│     └─ Login/Register (on update)
│
├─ AdminUser → AdminDashboard
│  └─ Conditional render based on userRole
│
├─ VendorUser → VendorDashboard
│  └─ Vendor-specific data display
│
└─ ProtectedRoute → Children components
   └─ requiredRole prop validation
```

## 7. Security Flow (Current Implementation)

```
┌─────────────────────────────────────────────────────────────────┐
│                  AUTHENTICATION SECURITY CHAIN                   │
└─────────────────────────────────────────────────────────────────┘

USER BROWSER
    │
    ├─ Enters credentials
    ▼
POST /api/login.php (HTTP/HTTPS?)
    │
    ├─ Server validates password against DB
    │  └─ Password comparison: $password == $user['password']
    │
    ├─ Server returns token ← TOKEN = PASSWORD ⚠️⚠️⚠️
    │
    ▼
localStorage.setItem('authToken', token)
    │
    ├─ Stored in plaintext in browser ⚠️
    ├─ Vulnerable to XSS ⚠️
    │
    ▼
SUBSEQUENT API CALLS
    │
    ├─ Header: Authorization: Bearer ${token}
    │
    ├─ Server receives token
    └─ Server... does NOT validate token? ⚠️ (not shown in API files)

┌─────────────────────────────────────────────────────────────────┐
│                  FRONTEND SECURITY                               │
└─────────────────────────────────────────────────────────────────┘

ProtectedRoute.jsx Checks:
✓ Token exists (localStorage)
✓ userInfo exists (localStorage)
✓ userInfo.id is valid
✓ requiredRole matches (if specified)

Issues:
✗ No CSRF token validation
✗ No token expiration
✗ No session timeout
✗ localStorage = XSS vulnerable
✗ No secure HTTP only flag
```

## 8. File Dependencies Graph

```
App.js (MAIN)
├── (imports)
│   ├── AdminUser.js
│   │   ├── AdminDashboard.js
│   │   │   ├── API: admin/dashboard-counts.php
│   │   │   └── Queries: userRole filters
│   │   ├── AdminManageUsers.js
│   │   │   └── API: get-users.php
│   │   ├── AdminManageVendors.js
│   │   │   └── API: get-vendors.php
│   │   └── AdminManageMembers.js
│   │       └── API: get-members.php
│   │
│   ├── VendorUser.js
│   │   └── VendorDashboard.js
│   │       ├── API: vendor/dashboard-counts.php
│   │       └── API: get-vendor-services.php
│   │
│   ├── Login.jsx
│   │   ├── API: /login.php
│   │   └── localStorage.setItem('userInfo', 'authToken')
│   │
│   ├── Register.js
│   │   ├── API: register-user.php
│   │   └── API: register-vendor.php
│   │
│   ├── LockUnlock.js
│   │   └── API: lock-unlock.php (status check)
│   │
│   └── Landingpage.jsx
│       ├── Public component
│       └── API: get-vendors.php (optional)
│
└── Protected by
    ├── ProtectedRoute.jsx
    │   └── Checks: authToken, userInfo, userRole
    │
    └── localStorage auth check
        ├── userInfo = {login_id, userRole, ...}
        └── authToken = {password}

store.js
├── Redux store
└── Used by:
    ├── AppSidebar
    └── Various UI components
```

---

## Summary Matrix

| Aspect | Implementation | Status |
|--------|---|---|
| **Routing** | Role-based in App.js | ✓ Complete |
| **Authentication** | localStorage + API | ⚠️ Weak (token = password) |
| **Authorization** | Frontend checks + DB userRole | ✓ Implemented |
| **Dashboard Separation** | 3 separate dashboards (Admin/Vendor/User) | ✓ Complete |
| **Role System** | 4 roles (admin, vendor, user, member) | ✓ Defined |
| **Session Management** | localStorage based | ✗ No expiration |
| **CSRF Protection** | Not visible | ✗ Missing |
| **XSS Prevention** | Depends on React (mostly safe) | ⚠️ Partial |
| **Password Security** | Stored and transmitted unsafely | ✗ CRITICAL |
| **API Security** | Authorization header required? | ⚠️ Not clear |

---

**Generated: December 23, 2025**

# AarogyaDoot Project Structure Scan

**Date:** December 23, 2025
**Project Type:** React + PHP (XAMPP) Web Application

---

## 1. ROUTING ARCHITECTURE

### Main Router Files
- **Primary Entry:** [src/App.js](src/App.js) (ACTIVE - Line 1-175)
- **Alternate:** [src/App.jsx](src/App.jsx) (Appears to be newer/alternative, may not be in use)
- **Legacy Routes:** [src/routes.js](src/routes.js) (Mostly commented out, partially active)

### Route Structure (Active in App.js)

#### Authentication Routes
- `/login` → [Login Component](src/views/pages/login/Login.jsx)
- `/register` → [Register Component](src/views/pages/register/Register.js)
- `/` (unauthenticated) → [Landingpage Component](src/views/pages/Landingpage.jsx)
- `/master-control` → [LockUnlock Component](src/views/pages/LockUnlock.js)
- `/privacy-policy` → [PrivacyPolicy Component](src/views/pages/PrivacyPolicy/PrivacyPolicy.jsx)

#### Admin Routes (Role: 'admin')
- `/` → AdminDashboard (AdminUser page="Home")
- `/manage-users` → Manage Users Interface
- `/manage-vendors` → Manage Vendors Interface
- `/manage-members` → Manage Members Interface
- `/view-members/:id` → View Member Details
- `/member-users-count/:id` → Member Users Count View
- Multiple `/vendor/*` routes for vendor categories

#### User Routes (Role: 'user' or 'member')
- `/` → User Home/Dashboard
- `/edit-profile` → Edit User Profile
- `/member-dashboard` → Member-specific Dashboard

#### Vendor Routes (Role: 'vendor')
- `/` → Vendor Dashboard (VendorUser page="Home")
- `/edit-profile` → Vendor Profile Editor
- `/manage-enquiries` → Manage Vendor Enquiries
- `/closed-enquiries` → View Closed Enquiries
- Category routes: `/vendor/general-physician`, `/vendor/pathology`, etc.

#### Special Routes
- `/privacy-policy` → Public Privacy Policy
- `*` → 404 Page Not Found

---

## 2. AUTHENTICATION SYSTEM

### Authentication Flow

#### Login Process
1. **Entry Point:** [src/views/Login/Login.jsx](src/views/Login/Login.jsx)
   - Takes credentials: `username` (mobile number) or `password`
   - Calls API endpoint: `/api/auth/login.php` or `/api/login.php`

2. **Backend Authentication:** [API/login.php](API/login.php)
   - Queries `login_master` table
   - Validates mobile number and password
   - Returns user with `userRole` field
   - Loads additional data based on role:
     - **user role:** Fetches from `user_master`
     - **vendor role:** Fetches from `vendor_master`
     - **admin role:** Basic info only

3. **Token Storage:** Upon success
   ```javascript
   localStorage.setItem('userInfo', JSON.stringify(userData))
   localStorage.setItem('authToken', token)
   ```

4. **Post-Login Redirect:** Based on `userRole`
   - `admin` → `/dashboard`
   - `vendor` → `/vendor/dashboard`
   - `user`/`member` → `/user/dashboard` or `/`
   - Default → `/user/dashboard`

### Authentication Guard
- **File:** [src/components/ProtectedRoute.jsx](src/components/ProtectedRoute.jsx)
- **Validation:** Checks for:
  - `localStorage.getItem('authToken')`
  - `localStorage.getItem('userInfo')` with valid `id`
  - Optional `requiredRole` parameter for role-based access
- **Fallback:** Redirects to `/login` if not authenticated
- **Unauthorized:** Redirects to `/unauthorized` if role doesn't match

### Registration System
- **User Registration:** [API/register-user.php](API/register-user.php)
  - Auto-assigns role: `'user'`
  - Creates entries in `user_master` and `login_master`
  
- **Vendor Registration:** [API/register-vendor.php](API/register-vendor.php)
  - Auto-assigns role: `'vendor'`
  - Creates entries in `vendor_master` and `login_master`

### Auth Token Details
- **Storage Method:** localStorage (NOT secure for sensitive data)
- **Token Source:** In login.php, token = user's password (⚠️ SECURITY ISSUE)
- **Bearer Token Format:** Used in API calls: `Authorization: Bearer ${token}`

---

## 3. DASHBOARD COMPONENTS

### Admin Dashboard
- **File:** [src/views/AdminUser/AdminDashboard.js](src/views/AdminUser/AdminDashboard.js)
- **Container:** [src/views/AdminUser/AdminUser.js](src/views/AdminUser/AdminUser.js)
- **Features:**
  - System-wide statistics (users, vendors, members)
  - Role-based conditional rendering for admin-only views
  - Vendor type counts
  - Dashboard counts API: `admin/dashboard-counts.php`
- **Accessed By:** Admin users only

### Vendor Dashboard
- **File:** [src/views/VendorUser/VendorDashboard.js](src/views/VendorUser/VendorDashboard.js)
- **Container:** [src/views/VendorUser/VendorUser.js](src/views/VendorUser/VendorUser.js)
- **Styles:** [src/views/VendorUser/VendorDashboard.css](src/views/VendorUser/VendorDashboard.css)
- **Responsive:** [src/views/VendorUser/VendorResponsive.css](src/views/VendorUser/VendorResponsive.css)
- **Features:**
  - Vendor-specific statistics
  - Enquiry management (active/closed)
  - API: `vendor/dashboard-counts.php?vendorId={vendorId}`
- **Accessed By:** Vendor users only

### User Dashboard (Role-Based)
- **Primary File:** [src/views/RoleUser/UserDashboard.jsx](src/views/RoleUser/UserDashboard.jsx)
- **Container:** [src/views/RoleUser/DefaultLayoutUser.js](src/views/RoleUser/DefaultLayoutUser.js)
- **Features:**
  - Generic user dashboard
  - Vendor listing
  - Session validation on mount
  - Redirect to login if session expired
- **Accessed By:** Regular users

### Member Dashboard
- **Route:** `/member-dashboard`
- **Container:** AdminUser with page="Member Dashboard"
- **Features:** Member-specific views and analytics

### Landing Page
- **File:** [src/views/pages/Landingpage.jsx](src/views/pages/Landingpage.jsx)
- **Features:**
  - Public-facing health dashboard
  - Service overview
  - Multi-language support (EN, Hindi, Marathi)
  - Hospital/vendor categories display

---

## 4. ROLE-BASED ACCESS CONTROL (RBAC)

### Roles Defined
| Role | Database Value | Access Level | Primary Component |
|------|---|---|---|
| **admin** | 'admin' | System Administration | AdminUser.js |
| **vendor** | 'vendor' | Service Provider | VendorUser.js |
| **user** | 'user' | Regular Member | AdminUser.js (Home) |
| **member** | 'member' | Group Member | AdminUser.js |

### Role Assignment
- **During Registration:** Hard-coded in API
  - Users → role = 'user'
  - Vendors → role = 'vendor'
  - Admins → manually inserted in DB

### Role Check Locations

#### Frontend Role Checks
1. **Route-Level Protection:** [src/App.js](src/App.js) Line 89-155
   ```javascript
   {userInfo.userRole == 'admin' && ( ... )}
   {userInfo.userRole == 'vendor' && ( ... )}
   {['user', 'member'].includes(userInfo.userRole) && ( ... )}
   ```

2. **Component-Level Checks:** Throughout dashboards
   - [AdminDashboard.js](src/views/AdminUser/AdminDashboard.js) Line 727, 767, 884, 943
   - [VendorDashboard.js](src/views/VendorUser/VendorDashboard.js) Line 327

3. **Protected Routes:** [src/components/ProtectedRoute.jsx](src/components/ProtectedRoute.jsx)
   - Supports optional `requiredRole` prop
   - Redirects to `/unauthorized` if role mismatch

#### Backend Role Checks
1. **Database Tables:**
   - `login_master` → stores `userRole` field
   - `user_master` → stores `userRole` field  
   - `vendor_master` → vendor-specific data

2. **API Endpoints:** Role validation in:
   - [API/get-users.php](API/get-users.php)
   - [API/admin/dashboard-counts.php](API/admin/dashboard-counts.php)
   - Various management endpoints

### Authorization Endpoints
- [API/get-users-list.php](API/get-users-list.php) - Lists all users (admin)
- [API/get-vendors.php](API/get-vendors.php) - Lists all vendors (admin)
- [API/get-users-vendors.php](API/get-users-vendors.php) - Lists vendors for user
- [API/lock-unlock.php](API/lock-unlock.php) - System lock control (admin)

---

## 5. CRITICAL FILES SUMMARY

### Frontend Files
| File | Purpose | Lines |
|------|---------|-------|
| [src/App.js](src/App.js) | Main router with role-based routing | 175 |
| [src/store.js](src/store.js) | Redux store (minimal) | ~15 |
| [src/routes.js](src/routes.js) | Route definitions (legacy) | 176 |
| [src/components/ProtectedRoute.jsx](src/components/ProtectedRoute.jsx) | Route protection wrapper | ~18 |
| [src/views/Login/Login.jsx](src/views/Login/Login.jsx) | Login form & handler | 130 |
| [src/views/AdminUser/AdminUser.js](src/views/AdminUser/AdminUser.js) | Admin container/navigator |  |
| [src/views/VendorUser/VendorUser.js](src/views/VendorUser/VendorUser.js) | Vendor container/navigator |  |
| [src/views/RoleUser/UserDashboard.jsx](src/views/RoleUser/UserDashboard.jsx) | Role-based user dashboard | 280 |
| [src/_nav.js](src/_nav.js) | Navigation menu config |  |

### Backend Files
| File | Purpose |
|------|---------|
| [API/login.php](API/login.php) | User authentication |
| [API/register-user.php](API/register-user.php) | User registration (role='user') |
| [API/register-vendor.php](API/register-vendor.php) | Vendor registration (role='vendor') |
| [API/db.php](API/db.php) | Database connection |
| [API/admin/dashboard-counts.php](API/admin/dashboard-counts.php) | Admin dashboard stats |
| [API/vendor/dashboard-counts.php](API/vendor/dashboard-counts.php) | Vendor dashboard stats |
| [API/lock-unlock.php](API/lock-unlock.php) | System access control |
| [API/get-users.php](API/get-users.php) | Fetch users by role |
| [API/get-vendors.php](API/get-vendors.php) | Fetch vendors |
| [API/get-vendors-by-service-type.php](API/get-vendors-by-service-type.php) | Vendor filtering |

### UI Component Files
| File | Purpose |
|------|---------|
| [src/components/AppHeader.js](src/components/AppHeader.js) | Header with auth info |
| [src/components/AppSidebar.js](src/components/AppSidebar.js) | Sidebar navigation |
| [src/components/AppContent.js](src/components/AppContent.js) | Main content router |
| [src/components/AppFooter.js](src/components/AppFooter.js) | Footer |
| [src/layout/DefaultLayout.js](src/layout/DefaultLayout.js) | Default layout wrapper |

---

## 6. KEY OBSERVATIONS

### ✅ Strengths
1. Clear role-based routing in App.js
2. Consistent userRole field across database
3. Protected route component for additional safety
4. Separate dashboards for different roles
5. Lazy-loaded components for performance

### ⚠️ Security Concerns
1. **Token = Password:** login.php returns password as token (Line 23)
2. **localStorage:** User data stored in localStorage (vulnerable to XSS)
3. **No CSRF protection:** No token validation visible
4. **Plain password:** Password field visible in registration and login

### 🔧 Architectural Notes
1. **Dual Router Files:** App.js is active, App.jsx and routes.js appear to be older
2. **State Management:** Minimal Redux usage (only sidebar state)
3. **Context Missing:** No React Context for global auth state
4. **API URLs:** Using `import.meta.env.VITE_API_URL` for configuration
5. **Lock/Unlock Feature:** System has a master lock at `/master-control`

### 📊 Database Structure Implied
- `login_master(login_id, mobileNumber, email, password, userRole, ...)`
- `user_master(user_id, login_id, firstName, lastName, email, ..., userRole, ...)`
- `vendor_master(vendor_id, login_id, name, ..., userRole, ...)`

---

## 7. RELATED FILE TREE

```
src/
├── App.js (MAIN ROUTER)
├── App.jsx (ALTERNATE - may be unused)
├── routes.js (LEGACY - mostly commented)
├── store.js (Redux)
├── views/
│   ├── Login/
│   │   └── Login.jsx
│   ├── AdminUser/
│   │   ├── AdminUser.js (Container)
│   │   ├── AdminDashboard.js
│   │   ├── AdminManageUsers.js
│   │   ├── AdminManageVendors.js
│   │   ├── AdminManageMembers.js
│   │   └── ...
│   ├── VendorUser/
│   │   ├── VendorUser.js (Container)
│   │   ├── VendorDashboard.js
│   │   ├── VendorDashboard.css
│   │   └── VendorResponsive.css
│   ├── RoleUser/
│   │   ├── UserDashboard.jsx
│   │   └── DefaultLayoutUser.js
│   ├── pages/
│   │   ├── login/
│   │   ├── register/
│   │   ├── Landingpage.jsx
│   │   └── PrivacyPolicy/
│   └── Member/
│       └── UserCounts.js
├── components/
│   ├── ProtectedRoute.jsx (AUTH GUARD)
│   ├── AppHeader.js
│   ├── AppSidebar.js
│   ├── AppContent.js
│   ├── AppFooter.js
│   └── ...
└── layout/
    ├── DefaultLayout.js
    ├── UserFields.js
    ├── VendorFields.js
    └── ...

API/
├── db.php (DATABASE CONNECTION)
├── login.php (AUTHENTICATION)
├── register-user.php (USER REGISTRATION)
├── register-vendor.php (VENDOR REGISTRATION)
├── lock-unlock.php (SYSTEM LOCK)
├── admin/
│   └── dashboard-counts.php
├── vendor/
│   └── dashboard-counts.php
└── [20+ additional API endpoints for CRUD operations]
```

---

## 8. RECOMMENDED NEXT STEPS

When making changes:

1. **For new features:** Modify routing in [src/App.js](src/App.js)
2. **For auth changes:** Update [API/login.php](API/login.php) and [src/components/ProtectedRoute.jsx](src/components/ProtectedRoute.jsx)
3. **For role additions:** 
   - Add to userRole options in database
   - Add conditional routes in App.js (Line 89-155)
   - Create corresponding dashboard component
   - Add role checks in relevant API endpoints
4. **For dashboard changes:** Modify respective files:
   - Admin: [src/views/AdminUser/AdminDashboard.js](src/views/AdminUser/AdminDashboard.js)
   - Vendor: [src/views/VendorUser/VendorDashboard.js](src/views/VendorUser/VendorDashboard.js)
   - User: [src/views/RoleUser/UserDashboard.jsx](src/views/RoleUser/UserDashboard.jsx)

---

**End of Scan Summary**

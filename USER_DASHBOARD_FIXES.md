# User Dashboard - Issue Analysis & Fixes

**Date:** December 23, 2025  
**Status:** ✅ FIXED

---

## Issues Identified

### 🔴 **Issue #1: Login API Endpoint Mismatch**
- **Location:** [src/views/Login/Login.jsx](src/views/Login/Login.jsx) Line 46
- **Problem:** 
  - Login component was calling: `/api/auth/login.php`
  - Actual API endpoint is at: `/api/login.php`
  - This caused 404 errors during login
- **Status:** ✅ FIXED

### 🔴 **Issue #2: Login Request Field Name Mismatch**
- **Location:** [src/views/Login/Login.jsx](src/views/Login/Login.jsx) Line 48-51
- **Problem:**
  - Login component sending: `{ username, password }`
  - API expects: `{ mobileNumber, password }`
  - This caused authentication failures even if endpoint was correct
- **Status:** ✅ FIXED

### 🔴 **Issue #3: Missing Route for /user/dashboard**
- **Location:** [src/App.js](src/App.js) Lines 120-127
- **Problem:**
  - Login.jsx redirects user to `/user/dashboard` after successful login
  - App.js had NO route defined for `/user/dashboard`
  - Result: Users would get 404 page instead of dashboard
- **Status:** ✅ FIXED

### 🟡 **Issue #4: User Data Parsing Issue**
- **Location:** [src/views/RoleUser/userDashboard.jsx](src/views/RoleUser/userDashboard.jsx) Line 33-42
- **Problem:**
  - Dashboard expected certain fields (id, name, email, etc.)
  - API returns data structure: `{ login_id, userRole, extraDetails: {...} }`
  - Component couldn't find fields, showing "N/A" for everything
- **Status:** ✅ FIXED

---

## Files Modified

### 1. [src/views/Login/Login.jsx](src/views/Login/Login.jsx)

#### Change 1: State initialization
```javascript
// BEFORE
const [credentials, setCredentials] = useState({ username: '', password: '' })

// AFTER
const [credentials, setCredentials] = useState({ mobileNumber: '', password: '' })
```

#### Change 2: API endpoint & request format
```javascript
// BEFORE
const response = await axios.post(
  `${import.meta.env.VITE_API_URL || 'http://localhost/aarogyadoot/api/'}auth/login.php`,
  {
    username: credentials.username,
    password: credentials.password
  }
)

// AFTER
const response = await axios.post(
  `${import.meta.env.VITE_API_URL || 'http://localhost/aarogyadoot/api/'}login.php`,
  {
    mobileNumber: credentials.mobileNumber,
    password: credentials.password
  }
)
```

#### Change 3: Form input label & placeholder
```javascript
// BEFORE
<label htmlFor="username" className="form-label font-weight-bold">Username</label>
<input
  type="text"
  id="username"
  name="username"
  value={credentials.username}
  placeholder="Enter your username"
  ...
/>

// AFTER
<label htmlFor="mobileNumber" className="form-label font-weight-bold">Mobile Number</label>
<input
  type="text"
  id="mobileNumber"
  name="mobileNumber"
  value={credentials.mobileNumber}
  placeholder="Enter your mobile number"
  ...
/>
```

#### Change 4: Demo credentials hint
```javascript
// BEFORE
Demo Credentials (if available): Username: user | Password: password

// AFTER
Demo Credentials (if available): Mobile: 9876543210 | Password: password
```

---

### 2. [src/App.js](src/App.js)

#### Change 1: Import UserDashboard component
```javascript
// BEFORE
const AdminUser = React.lazy(() => import('./views/AdminUser/AdminUser'))
const VendorUser = React.lazy(() => import('./views/VendorUser/VendorUser'))
const DefaultLayoutUser = React.lazy(() => import('./views/RoleUser/DefaultLayoutUser'))

// AFTER
const AdminUser = React.lazy(() => import('./views/AdminUser/AdminUser'))
const VendorUser = React.lazy(() => import('./views/VendorUser/VendorUser'))
const DefaultLayoutUser = React.lazy(() => import('./views/RoleUser/DefaultLayoutUser'))
const UserDashboard = React.lazy(() => import('./views/RoleUser/userDashboard'))
```

#### Change 2: Add /user/dashboard route
```javascript
// BEFORE
{['user', 'member'].includes(userInfo.userRole) &&(
  <>
    <Route path="/" element={<AdminUser page="Home" />} />
    <Route path="/edit-profile" element={<AdminUser page="Edit Profile" />} />
  </>
)}

// AFTER
{['user', 'member'].includes(userInfo.userRole) &&(
  <>
    <Route path="/" element={<AdminUser page="Home" />} />
    <Route path="/edit-profile" element={<AdminUser page="Edit Profile" />} />
    <Route path="/user/dashboard" element={<UserDashboard />} />
  </>
)}
```

---

### 3. [src/views/RoleUser/userDashboard.jsx](src/views/RoleUser/userDashboard.jsx)

#### Change: Fixed user data parsing from API response

```javascript
// BEFORE - Expected flat object structure
try {
  const parsedUser = JSON.parse(userInfo)
  setUser(parsedUser)
  console.log('✅ User data parsed:', parsedUser)
  console.log('🔍 USER KEYS:', Object.keys(parsedUser))
} catch (err) {
  // ...
}

// AFTER - Handles nested structure from API
try {
  const parsedUser = JSON.parse(userInfo)
  
  // Extract actual user data from either the top level or extraDetails
  const actualUserData = parsedUser.extraDetails || parsedUser
  
  // Ensure we have an ID field for the component to work
  const userData = {
    id: actualUserData.user_id || actualUserData.id || parsedUser.login_id || 'Unknown',
    name: actualUserData.firstName ? 
      `${actualUserData.firstName} ${actualUserData.lastName || ''}`.trim() : 
      (actualUserData.vendorName || 'User'),
    email: actualUserData.email || 'N/A',
    mobileNumber: actualUserData.mobileNumber || 'N/A',
    dateOfBirth: actualUserData.dateOfBirth || 'N/A',
    address: actualUserData.addressLine1 || 'N/A',
    paymentStatus: actualUserData.paymentStatus || 'Pending',
    accountStatus: 'Active',
    userRole: parsedUser.userRole || 'user'
  }
  
  setUser(userData)
  console.log('✅ User data parsed:', userData)
  console.log('🔍 USER KEYS:', Object.keys(userData))
} catch (err) {
  // ...
}
```

---

## How the Fix Works

### Login Flow (Fixed)

```
1. User enters mobile number & password
   ↓
2. Login component sends to /api/login.php (NOT /api/auth/login.php)
   POST body: { mobileNumber: "...", password: "..." }
   ↓
3. API checks login_master table
   ↓
4. API returns: {
     success: true,
     user: {
       login_id: 123,
       userRole: 'user',
       token: 'password',
       extraDetails: {
         user_id: 456,
         firstName: 'John',
         lastName: 'Doe',
         email: 'john@example.com',
         mobileNumber: '...',
         ...
       }
     }
   }
   ↓
5. Login stores in localStorage:
   - userInfo: { login_id, userRole, token, extraDetails }
   - authToken: token
   ↓
6. Login checks userRole:
   - If role='user' → Redirects to /user/dashboard ✅ NOW WORKS
   ↓
7. App.js routes user to /user/dashboard route
   ↓
8. UserDashboard component mounts
   ↓
9. UserDashboard reads localStorage userInfo
   ↓
10. UserDashboard parses data structure:
    - Extracts from extraDetails if present
    - Maps user_master fields to component fields
    - Sets state with proper data
    ↓
11. Component displays:
    - User ID
    - Full Name
    - Email
    - Mobile Number
    - Address
    - Payment & Account Status
    - Healthcare Providers list
```

---

## Testing Checklist

- [ ] Test login with a valid user mobile number
- [ ] Verify redirect to `/user/dashboard` happens
- [ ] Check if user data displays correctly (name, email, etc.)
- [ ] Verify vendor list loads (or fallback vendors show)
- [ ] Test logout/session expiration
- [ ] Try invalid credentials → should show error
- [ ] Check browser console for any errors

---

## Root Cause Summary

| Issue | Root Cause | Impact | Severity |
|-------|-----------|--------|----------|
| Wrong API endpoint | Copy-paste error / wrong assumption | Login always 404s | CRITICAL |
| Wrong field names | API not followed | Login rejected even if endpoint worked | CRITICAL |
| Missing route | Component exists but route not defined | Blank page after login | CRITICAL |
| Data parsing issue | Structure mismatch between API response and component expectations | User info shows "N/A" | HIGH |

---

## Additional Recommendations

1. **Create a consistent login flow document** showing:
   - Expected request format
   - Expected response structure
   - Field mappings

2. **Add error boundary** in UserDashboard to catch parsing errors gracefully

3. **Consider improving API error messages** to help debugging

4. **Add environment variable validation** in component initialization

5. **Create unit tests** for login flow to prevent future regressions

---

**All fixes have been applied and are ready for testing.**

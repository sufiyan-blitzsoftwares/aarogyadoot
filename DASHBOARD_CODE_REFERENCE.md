# User Dashboard - Code Implementation Reference

## 📝 File Location
```
src/views/RoleUser/userDashboard.jsx
```

## 🔧 Key Code Additions

### 1. State Management (Lines 31-32)
```jsx
const [editableFields, setEditableFields] = useState({})
const [isEditing, setIsEditing] = useState(false)
```

**Purpose:**
- `editableFields`: Stores temporary values entered by user before save
- `isEditing`: Boolean toggle for switching between view/edit mode

### 2. Save Handler Function (Lines 359-391)
```jsx
const handleSaveChanges = async () => {
  try {
    // Prepare updated user data by parsing combined fields
    const updatedData = {
      firstName: editableFields.fullName?.split(' ')[0] || userDetails.firstName,
      lastName: editableFields.fullName?.split(' ').slice(1).join(' ') || userDetails.lastName,
      email: editableFields.email || userDetails.email,
      mobileNumber: editableFields.mobile || userDetails.mobileNumber,
      dateOfBirth: editableFields.dob || userDetails.dateOfBirth,
      city: editableFields.location?.split(',')[0]?.trim() || userDetails.city,
      district: editableFields.location?.split(',')[1]?.trim() || userDetails.district,
      addressLine1: editableFields.address || userDetails.addressLine1
    }

    // Update local state first (faster UX)
    setUserDetails({
      ...userDetails,
      ...updatedData
    })

    // Persist to browser localStorage
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    if (userInfo.extraDetails) {
      userInfo.extraDetails = {
        ...userInfo.extraDetails,
        ...updatedData
      }
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
    }

    // Clear temporary fields and exit edit mode
    setEditableFields({})
    setIsEditing(false)

    // User feedback
    alert('✅ Profile updated successfully!')
  } catch (error) {
    console.error('❌ Error saving changes:', error)
    alert('❌ Failed to save changes. Please try again.')
  }
}
```

**Workflow:**
1. Collects values from editableFields state
2. Parses combined "Full Name" field into firstName + lastName
3. Parses "Location" field (e.g., "Mumbai, MH") into city + district
4. Updates React component state (instant feedback)
5. Saves to localStorage (persists across refreshes)
6. Clears temporary storage and exits edit mode
7. Shows success confirmation to user

### 3. Edit Button with Smart Handler (Lines 507-524)
```jsx
<button
  onClick={() => {
    if (isEditing) {
      handleSaveChanges()      // Save when in edit mode
    } else {
      setIsEditing(true)       // Enter edit mode when viewing
    }
  }}
  style={{
    padding: '10px 20px',
    background: isEditing 
      ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'  // Green when editing
      : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', // Purple when viewing
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.3s'
  }}
>
  {isEditing ? '✓ Save Changes' : '✏️ Edit Profile'}
</button>
```

**Behavior:**
- **View Mode**: Purple button "✏️ Edit Profile" → Click to enter edit mode
- **Edit Mode**: Green button "✓ Save Changes" → Click to save edits
- Smooth color transition with 0.3s animation

### 4. Simplified Card Design (Lines 531-747)
Each card follows this pattern:

```jsx
<div className="col-12 col-sm-6 col-lg-4">
  <div style={{ 
    padding: '16px',
    background: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%)',
    borderLeft: '4px solid #4facfe',
    borderRadius: '8px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.06)'
  }}>
    {/* Label */}
    <p style={{ 
      fontSize: '0.75rem', 
      color: '#4facfe', 
      fontWeight: '700', 
      marginBottom: '8px', 
      textTransform: 'uppercase' 
    }}>
      👤 Full Name
    </p>
    
    {/* Content: Conditional based on edit mode and field value */}
    {isEditing && (email === 'Not Provided' || !email) ? (
      <input
        type="text"
        placeholder="Enter..."
        value={editableFields.fullName || fullName}
        onChange={(e) => setEditableFields({...editableFields, fullName: e.target.value})}
        style={{
          width: '100%',
          padding: '8px',
          border: '2px solid #4facfe',
          borderRadius: '6px',
          fontSize: '1rem',
          fontWeight: '600'
        }}
      />
    ) : (
      <p style={{ 
        fontSize: '1.1rem', 
        color: '#2c3e50', 
        fontWeight: '700', 
        margin: '0' 
      }}>
        {fullName}
      </p>
    )}
  </div>
</div>
```

### 5. Conditional Field Rendering
**For Text Fields (always show input when empty):**
```jsx
{isEditing && (fieldValue === 'Not Provided' || !fieldValue) ? (
  <input type="text" ... />
) : (
  <p>{fieldValue}</p>
)}
```

**For Date Fields (special HTML5 date picker):**
```jsx
{isEditing && (dob === 'Not Provided' || !dob) ? (
  <input type="date" ... />
) : (
  <p>{dob}</p>
)}
```

**For Textarea (multi-line addresses):**
```jsx
{isEditing && (address === 'Not Provided' || !address) ? (
  <textarea rows="2" ... />
) : (
  <p>{address}</p>
)}
```

**For Read-only Fields (never editable):**
```jsx
<p style={{ ... }}>
  {userAutoId}
</p>
```

**For Status Badges (special display):**
```jsx
<div style={{
  display: 'inline-block',
  padding: '8px 16px',
  borderRadius: '20px',
  fontSize: '0.9rem',
  fontWeight: '700',
  backgroundColor: accountStatus === 'Active' ? '#d4edda' : '#f8d7da',
  color: accountStatus === 'Active' ? '#155724' : '#721c24'
}}>
  {accountStatus === 'Active' ? '🟢 Active' : '🔴 ' + accountStatus}
</div>
```

## 🎨 Color Palette Reference

### Card Left-Border Colors
```javascript
const colors = {
  purple: '#667eea',      // User ID, Status
  blue: '#4facfe',        // Name, Location
  red: '#ff9a9e',         // Email
  orange: '#ffa400',      // Mobile
  pink: '#f5576c',        // Card, Age
  green: '#38ef7d',       // Joined Date
  darkGreen: '#38a050',   // Address
  purpleDark: '#764ba2'   // DOB
}

// Matching gradient backgrounds
const gradients = {
  purple: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)',
  blue: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%)',
  red: 'linear-gradient(135deg, #ffe5e7 0%, #ffffff 100%)',
  orange: 'linear-gradient(135deg, #fff9e6 0%, #ffffff 100%)',
  pink: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 100%)',
  green: 'linear-gradient(135deg, #f0fff4 0%, #ffffff 100%)',
  darkGreen: 'linear-gradient(135deg, #f0fff4 0%, #ffffff 100%)',
  purpleDark: 'linear-gradient(135deg, #f7f0ff 0%, #ffffff 100%)'
}
```

## 📊 Field Mapping

### Display-Only Fields
```javascript
const displayOnlyFields = [
  'userAutoId',           // Unique user ID
  'memberCardNumber',     // Membership card
  'joinedDate',          // Registration date
  'age',                 // Calculated from DOB
  'paymentStatus',       // Payment badge
  'accountStatus'        // Account status badge
]
```

### Editable Fields (When Empty)
```javascript
const editableFields = [
  'fullName',            // Combined first + last name
  'email',              // Email address
  'mobile',             // Phone number
  'dob',                // Date of birth
  'location',           // City + state
  'address'             // Full address
]
```

## 🚀 State Updates Examples

### Entering Edit Mode
```jsx
// User clicks Edit button
onClick={() => setIsEditing(true)}

// Result: Component re-renders with:
// - Button changes from purple "✏️ Edit Profile" to green "✓ Save Changes"
// - Empty fields show input boxes instead of text
// - All input fields become focusable/editable
```

### Updating a Field While Editing
```jsx
// User types in email input
<input onChange={(e) => setEditableFields({...editableFields, email: e.target.value})} />

// Result: editableFields state becomes:
// { email: 'newemail@example.com' }

// Display updates in real-time to show what user is typing
```

### Saving Changes
```jsx
// User clicks Save button
handleSaveChanges()

// Result:
// 1. userDetails state updates with new values
// 2. localStorage['userInfo'].extraDetails updates
// 3. editableFields state clears: {}
// 4. isEditing state changes: false
// 5. Button changes back to purple "✏️ Edit Profile"
// 6. All fields show as display-only again
// 7. Alert shown: "✅ Profile updated successfully!"
```

## 📱 Responsive Breakpoints

### CSS Classes Used
```jsx
// Grid system (Bootstrap)
<div className="col-12 col-sm-6 col-lg-4">
  {/* 
    col-12:   Full width on mobile (xs: <576px)
    col-sm-6: Half width on tablets (sm: 576px - 768px)
    col-lg-4: One-third width on desktop (lg: 992px+)
  */}
</div>

<div className="row g-3">
  {/* g-3 = gap of 1rem (16px) between columns and rows */}
</div>
```

### Flex Layout for Header
```jsx
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
  {/* Title on left, button on right, vertically centered */}
</div>
```

## ⚡ Performance Tips

1. **Memoization Candidate**: The 12-card grid could be memoized if userDetails doesn't change frequently
2. **Lazy Loading**: If many users data, consider lazy loading additional sections
3. **Debouncing**: For real-time validation, debounce onChange handlers
4. **Local Storage Async**: Consider using IndexedDB for larger datasets
5. **CSS Optimization**: Extract gradient/style definitions to constants to avoid recreating on each render

## 🔍 Debugging Helpers

### Console Logs to Add
```jsx
// When entering edit mode
if (isEditing) console.log('📝 Edit mode enabled, editableFields:', editableFields)

// When saving
console.log('💾 Saving changes:', updatedData)

// When updating state
console.log('🔄 Updated userDetails:', userDetails)

// When saving to localStorage
console.log('📦 Saved to localStorage:', localStorage.getItem('userInfo'))
```

### Testing Edit Flow
```jsx
// Open browser console and manually test:

// 1. Check initial state
console.log(JSON.parse(localStorage.getItem('userInfo')))

// 2. Simulate user clicking edit
// (UI: Button changes color, empty fields become inputs)

// 3. Simulate entering data
// (UI: Input values update in real-time)

// 4. Click save
// (UI: Button changes back, fields become display-only)

// 5. Verify persistence
console.log(JSON.parse(localStorage.getItem('userInfo')))
// Should show updated values
```

## 🔗 Related Files
- `src/views/RoleUser/userDashboard.jsx` - Main component (THIS FILE)
- `src/views/Admin/AdminManageUsers.js` - Admin dashboard (uses userAutoId)
- `API/get-users.php` - Backend API (should return userAutoId)

## 📚 Dependencies
- React (hooks: useState, useEffect, useNavigate)
- axios (API calls)
- CoreUI React (UI components)
- Bootstrap (grid system, utilities)


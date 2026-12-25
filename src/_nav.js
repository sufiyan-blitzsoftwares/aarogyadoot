import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  cilSpeedometer,
  cilPencil,
  cilNotes,
} from '@coreui/icons'
import { CNavItem } from '@coreui/react'

const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
const userRole = String(userInfo?.userRole || '').toLowerCase()
const defaultDashboardPath = userRole === 'member' ? '/member-dashboard' : '/user/dashboard'
const rawUserId = String(userInfo?.extraDetails?.aarogyadootUserId || '').trim()
const hasValidUserId =
  rawUserId !== '' &&
  rawUserId.toLowerCase() !== 'n/a' &&
  rawUserId.toLowerCase() !== 'not available'

const _nav = [
  {
    component: CNavItem,
    name: 'Dashboard',
    to: defaultDashboardPath,
    icon: <CIcon icon={cilSpeedometer} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Edit Profile',
    to: '/edit-profile',
    icon: <CIcon icon={cilPencil} customClassName="nav-icon" />,
  },
  {
    component: CNavItem,
    name: 'Vendors',
    to: '/vendors',
    icon: <CIcon icon={cilNotes} customClassName="nav-icon" />,
    ...(userRole === 'user' && !hasValidUserId
      ? {
          disabled: true,
          badge: { color: 'warning', text: 'User ID required' },
        }
      : {}),
  },
//   {
//   component: CNavItem,
//   name: 'Logout',
//   icon: <CIcon icon={cilAccountLogout} customClassName="nav-icon" />,
//   className: 'nav-link nav-logout bg-danger text-white fw-bold border-top py-3 mt-auto w-100',
//   onClick: () => {
//     localStorage.clear()
//     sessionStorage.clear()
//     // Redirect after clearing storage
//     window.location.href = '/'
//   },
// }

]

export default _nav

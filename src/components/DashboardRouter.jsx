import React from 'react'
import AdminUser from '../views/AdminUser/AdminUser'
import UserDashboard from '../views/RoleUser/userDashboard'

const DashboardRouter = () => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const userRole = userInfo?.userRole

  // Route based on user role
  if (userRole === 'user') {
    return <UserDashboard />
  } else if (userRole === 'admin' || userRole === 'vendor' || userRole === 'member') {
    return <AdminUser page="Home" />
  }

  // Default fallback
  return <UserDashboard />
}

export default DashboardRouter

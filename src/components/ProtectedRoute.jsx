import React from 'react'
import { Navigate } from 'react-router-dom'

const ProtectedRoute = ({ children }) => {
  const userInfoStr = localStorage.getItem('userInfo')
  const hasAuth = !!userInfoStr

  // If no auth, redirect to login
  if (!hasAuth) {
    return <Navigate to="/login" replace />
  }

  // If auth exists, render the protected component
  return children
}

export default ProtectedRoute

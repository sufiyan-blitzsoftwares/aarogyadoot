import React from 'react'
import { useNavigate } from 'react-router-dom'

const UnauthorizedPage = () => {
  const navigate = useNavigate()

  return (
    <div className="container text-center py-5">
      <h1>403 - Unauthorized</h1>
      <p>You don't have permission to access this page.</p>
      <button className="btn btn-primary" onClick={() => navigate('/login')}>
        Return to Login
      </button>
    </div>
  )
}

export default UnauthorizedPage

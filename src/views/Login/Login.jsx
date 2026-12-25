// src/views/Login/Login.jsx
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const Login = () => {
  const [credentials, setCredentials] = useState({ mobileNumber: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setCredentials({ ...credentials, [name]: value })
    setError('')
  }

  const handleLoginSuccess = (userData, token) => {
    // Store user info and token
    localStorage.setItem('userInfo', JSON.stringify(userData))
    localStorage.setItem('authToken', token)

    console.log('✅ Login Success - userData:', userData)
    console.log('✅ User Role:', userData.userRole || userData.role)

    // Use navigate instead of window.location.href
    // Small delay to ensure localStorage is synced
    setTimeout(() => {
      navigate('/dashboard', { replace: true })
    }, 50)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Use correct API endpoint and field names matching backend
      const API = import.meta.env.VITE_API_URL;

      const response = await axios.post(`${API}/login.php`, {
        mobileNumber: credentials.mobileNumber,
        password: credentials.password,
      })

      if (response.data.success) {
        handleLoginSuccess(response.data.user, response.data.token)
      } else {
        setError(response.data.message || 'Login failed. Please try again.')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError(err.response?.data?.message || 'Invalid username or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="container-fluid py-4"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      <div
        className="card p-4 mb-4"
        style={{
          maxWidth: '400px',
          width: '100%',
          borderRadius: '12px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
        }}
      >
        <h2 className="mb-4 text-center font-weight-bold">AarogyaDoot Login</h2>

        {error && (
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            {error}
            <button type="button" className="btn-close" onClick={() => setError('')}></button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="mobileNumber" className="form-label font-weight-bold">
              Mobile Number
            </label>
            <input
              type="text"
              className="form-control"
              id="mobileNumber"
              name="mobileNumber"
              value={credentials.mobileNumber}
              onChange={handleInputChange}
              placeholder="Enter your mobile number"
              required
              disabled={loading}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label font-weight-bold">
              Password
            </label>
            <input
              type="password"
              className="form-control"
              id="password"
              name="password"
              value={credentials.password}
              onChange={handleInputChange}
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 font-weight-bold"
            disabled={loading}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              border: 'none',
            }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <hr />

        <p className="text-center text-muted small">
          Demo Credentials (if available):
          <br />
          Mobile: 9876543210 | Password: password
        </p>
      </div>
    </div>
  )
}

export default Login

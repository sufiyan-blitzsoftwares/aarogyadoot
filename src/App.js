import React, { Suspense, useEffect, useState } from 'react'
import { Navigate, Route, BrowserRouter as Router, Routes } from 'react-router-dom'

import { CSpinner, useColorModes } from '@coreui/react'
import './scss/style.scss'
import Cookies from 'js-cookie'
import axios from 'axios'
import logo from 'src/assets/images/logo.png'
import Landingpage from './views/pages/Landingpage'
import AdminViewMembers from './views/AdminUser/AdminViewMembers'
import UserCounts from './views/Member/UserCounts'

// Containers
const AdminUser = React.lazy(() => import('./views/AdminUser/AdminUser'))
const VendorUser = React.lazy(() => import('./views/VendorUser/VendorUser'))
const DefaultLayoutUser = React.lazy(() => import('./views/RoleUser/DefaultLayoutUser'))
const UserDashboard = React.lazy(() => import('./views/RoleUser/userDashboard'))
const MemberDashboardRoute = React.lazy(() => import('./views/Member/MemberDashboardRoute'))

// Pages
const Login = React.lazy(() => import('./views/pages/login/Login'))
const Register = React.lazy(() => import('./views/pages/register/Register'))
const PrivacyPolicy = React.lazy(() => import('./views/pages/PrivacyPolicy/PrivacyPolicy'))
const AboutUs = React.lazy(() => import('./views/pages/AboutUs'))
const LockUnlock = React.lazy(() => import('./views/pages/LockUnlock'))
const Page404 = React.lazy(() => import('./views/pages/page404/Page404'))

const App = () => {
  // const { isColorModeSet, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')
  // const storedTheme = useSelector((state) => state.theme)

  // useEffect(() => {
  //   const urlParams = new URLSearchParams(window.location.href.split('?')[1])
  //   const theme = urlParams.get('theme') && urlParams.get('theme').match(/^[A-Za-z0-9\s]+/)[0]
  //   if (theme) {
  //     setColorMode('light')
  //   }

  //   if (isColorModeSet()) {
  //     return
  //   }

  //   setColorMode(storedTheme)
  // }, [])

  // Store userInfo in state instead of reading it once
  const [userInfo, setUserInfo] = useState(JSON.parse(localStorage.getItem('userInfo') || '{}'))
  const isAuthenticated = ['admin', 'member', 'user', 'vendor'].includes(userInfo?.userRole)

  const [status, setStatus] = useState('')
  // const API_URL = `http://localhost:8080/aarogyadoot/api/lock-unlock.php`;
  const API_URL = `${import.meta.env.VITE_API_URL}lock-unlock.php`

  const fetchStatus = async () => {
    try {
      const response = await axios.get(API_URL, { params: { action: 'status' } })
      setStatus(response.data.status)
    } catch (error) {
      // If API fails, set to 'unlocked' to allow the app to function
      setStatus('unlocked')
    }
  }

  useEffect(() => {
    fetchStatus()

    // Listen for localStorage changes
    const handleStorageChange = (e) => {
      if (e.key === 'userInfo') {
        setUserInfo(JSON.parse(e.newValue || '{}'))
        console.log('🔄 userInfo updated from storage:', JSON.parse(e.newValue || '{}'))
      }
    }

    // Also listen for changes in the same tab
    const watchLocalStorage = () => {
      const storedUserInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
      if (JSON.stringify(storedUserInfo) !== JSON.stringify(userInfo)) {
        setUserInfo(storedUserInfo)
      }
    }

    const interval = setInterval(watchLocalStorage, 500)
    window.addEventListener('storage', handleStorageChange)

    console.log('🔍 App initialized, userInfo:', userInfo)
    return () => {
      clearInterval(interval)
      window.removeEventListener('storage', handleStorageChange)
    }
  }, [])

  return (
    <Router>
      <Suspense
        fallback={
          <div className="pt-3 text-center">
            <CSpinner color="primary" variant="grow" />
          </div>
        }
      >
        {!status ? (
          <div className="d-flex justify-content-center align-items-center vh-100">
            <div className="text-center">
              <img width={150} src={logo} className="sidebar-brand-full" />
              <br />
              <br />
              Loading <CSpinner size="sm" color="primary" variant="grow" />
            </div>
          </div>
        ) : (
          <Routes>
            <Route path="/master-control" name="Master Lock" element={<LockUnlock />} />

            {status === 'unlocked' && (
              <>
                {isAuthenticated ? (
                  <>
                    {userInfo.userRole == 'admin' && (
                      <>
                        <Route path="/" element={<AdminUser page="Home" />} />
                        <Route path="/manage-users" element={<AdminUser page="Manage Users" />} />
                        <Route
                          path="/manage-vendors"
                          element={<AdminUser page="Manage Vendors" />}
                        />
                        <Route
                          path="/manage-members"
                          element={<AdminUser page="Manage Members" />}
                        />
                        <Route path="/appointments" element={<AdminUser page="Appointments" />} />
                        <Route
                          path="/advertisements"
                          element={<AdminUser page="Advertisements" />}
                        />
                        <Route
                          path="/user-advertisements"
                          element={<AdminUser page="Users Post" />}
                        />
                        <Route path="/user-patients" element={<AdminUser page="User Patients" />} />

                        {/* <Route path="/view-members/:id" element={<AdminViewMembers />} /> */}
                        <Route
                          path="/view-members/:id"
                          element={<AdminUser page="View Members" />}
                        />
                        {/* <Route path="/member-users-count/:id" element={<AdminUser page="Member Users Count" />} /> */}

                        {/* <Route path="/user-counts/:memberId" element={<UserCounts />} /> */}
                      </>
                    )}

                    {userInfo.userRole == 'admin' && (
                      <>
                        <Route
                          path="/member-users-count/:id"
                          element={<AdminUser page="Member Users Count" />}
                        />
                      </>
                    )}
                    {userInfo.userRole == 'member' && (
                      <>
                        <Route path="/" element={<MemberDashboardRoute />} />
                        <Route path="/member-dashboard" element={<MemberDashboardRoute />} />
                        <Route path="/member-home" element={<MemberDashboardRoute />} />
                        <Route
                          path="/member/tc-dashboard"
                          element={<Navigate to="/member-dashboard" replace />}
                        />
                        <Route
                          path="/member/dc-dashboard"
                          element={<Navigate to="/member-dashboard" replace />}
                        />
                        <Route
                          path="/member/am-dashboard"
                          element={<Navigate to="/member-dashboard" replace />}
                        />
                      </>
                    )}
                    {/* {userInfo.userRole === 'user' && ( */}
                    {userInfo.userRole == 'user' && (
                      <>
                        <Route path="/" element={<UserDashboard />} />
                        <Route path="/edit-profile" element={<AdminUser page="Edit Profile" />} />
                        <Route path="/user/dashboard" element={<UserDashboard />} />
                        <Route path="/vendors" element={<UserDashboard />} />
                      </>
                    )}

                    {userInfo.userRole == 'vendor' && (
                      <>
                        <Route path="/" element={<VendorUser page="Home" />} />
                        <Route path="/edit-profile" element={<VendorUser page="Edit Profile" />} />
                        <Route
                          path="/manage-enquiries"
                          element={<VendorUser page="Manage Enquiries" />}
                        />
                        <Route
                          path="/closed-enquiries"
                          element={<VendorUser page="Closed Enquiries" />}
                        />
                      </>
                    )}

                    <Route
                      path="/vendor/general-physician"
                      element={<AdminUser page="General Physician" />}
                    />
                    <Route
                      path="/vendor/children-opd"
                      element={<AdminUser page="Children OPD" />}
                    />
                    <Route
                      path="/vendor/eyes-hospital"
                      element={<AdminUser page="Eyes Hospital" />}
                    />
                    <Route
                      path="/vendor/ent-hospital"
                      element={<AdminUser page="ENT Hospital" />}
                    />
                    <Route
                      path="/vendor/dermatologist"
                      element={<AdminUser page="Dermatologist" />}
                    />
                    <Route
                      path="/vendor/ayurvedic-clinic"
                      element={<AdminUser page="Ayurvedic Clinic" />}
                    />
                    <Route path="/vendor/pathology" element={<AdminUser page="Pathology" />} />
                    <Route
                      path="/vendor/sonography"
                      element={<AdminUser page="Sonography / X-Ray / CT Scan" />}
                    />
                    <Route
                      path="/vendor/medical-generic"
                      element={<AdminUser page="Medical / Generic" />}
                    />
                    <Route path="/vendor/govt-yojna" element={<AdminUser page="Govt Yojna" />} />
                    <Route path="/vendor/ambulance" element={<AdminUser page="Ambulance" />} />
                    <Route path="/vendor/blood-bank" element={<AdminUser page="Blood Bank" />} />
                    <Route
                      path="/vendor/speciality-hospital"
                      element={<AdminUser page="Speciality Hospital" />}
                    />
                    <Route
                      path="/vendor/multi-speciality-hospital"
                      element={<AdminUser page="Multi-Speciality Hospital" />}
                    />
                    <Route
                      path="/vendor/multi-speciality-with-yojna"
                      element={<AdminUser page="Multi-Speciality with Yojna" />}
                    />
                  </>
                ) : (
                  <>
                    <Route exact path="/login" name="Login Page" element={<Login />} />
                    <Route exact path="/register" name="Register Page" element={<Register />} />
                    {/* <Route exact path="/CustomPage" name="Custom Page" element={<CustomPage/>} /> */}
                    <Route exact path="/" name="Landing Page" element={<Landingpage />} />
                    <Route exact path="/about-us" name="About Us" element={<AboutUs />} />
                  </>
                )}
              </>
            )}

            <Route path="/privacy-policy" name="Privacy Policy" element={<PrivacyPolicy />} />
            <Route path="*" name="404" element={<Page404 />} />
          </Routes>
        )}
      </Suspense>
    </Router>
  )
}

export default App





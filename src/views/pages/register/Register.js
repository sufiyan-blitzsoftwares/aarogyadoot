// import React, { useState } from 'react'
// import {
//   CCard,
//   CCardBody,
//   CCol,
//   CContainer,
//   CNav,
//   CNavItem,
//   CNavLink,
//   CRow,
//   CWidgetStatsB,
// } from '@coreui/react'
// import CIcon from '@coreui/icons-react'
// import { cilArrowCircleLeft, cilSitemap, cilUserPlus } from '@coreui/icons'
// import { Link } from 'react-router-dom'
// import UserFields from '../../../layout/UserFields'
// import VendorFields from '../../../layout/VendorFields'
// import MemberFields from '../../../layout/MemberFields' // ✅ Make sure this import is correct

// const Register = () => {
//   const [userRole, setUserRole] = useState('user')

//   return (
//     <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center bg-register">
//       <CContainer>
//         <CRow className="justify-content-center">
//           <CCol md={9} lg={7} xl={6}>
//             <br />
//             <CCard className="mx-4">
//               <CWidgetStatsB color="primary" inverse value="Create your account" text="" />
//               <CNav variant="underline-border">
//                 <CNavItem>
//                   <CNavLink
//                     active={userRole === 'user'}
//                     onClick={() => setUserRole('user')}
//                   >
//                     <CIcon icon={cilUserPlus} className="me-2" />
//                     As User
//                   </CNavLink>
//                 </CNavItem>
//                 <CNavItem>
//                   <CNavLink
//                     active={userRole === 'vendor'}
//                     onClick={() => setUserRole('vendor')}
//                   >
//                     <CIcon icon={cilSitemap} className="me-2" />
//                     As Vendor
//                   </CNavLink>
//                 </CNavItem>
//                 <CNavItem>
//                   <CNavLink
//                     active={userRole === 'member'}
//                     onClick={() => setUserRole('member')}
//                   >
//                     <CIcon icon={cilSitemap} className="me-2" />
//                     As Member
//                   </CNavLink>
//                 </CNavItem>
//               </CNav>
//               <CCardBody className="p-4">
//                 {userRole === 'user' && <UserFields setUserRole={setUserRole} userRole={userRole} />}
//                 {userRole === 'vendor' && <VendorFields setUserRole={setUserRole} userRole={userRole} />}
//                 {userRole === 'member' && <MemberFields setUserRole={setUserRole} userRole={userRole} />} 
//               </CCardBody>
//             </CCard>
//             <br />
//             <div style={{ textAlign: 'center' }}>
//               <Link className="btn btn-dark" to="/">
//                 <CIcon icon={cilArrowCircleLeft} /> Already have an account?
//               </Link>
//             </div>
//             <br />
//           </CCol>
//         </CRow>
//       </CContainer>
//     </div>
//   )
// }

// export default Register

// src/views/auth/Register.jsx
import React, { useState, useMemo } from 'react'
import {
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CNav,
  CNavItem,
  CNavLink,
  CRow,
  CAvatar,
  CButton,
  CToast,
  CToaster,
  CToastHeader,
  CToastBody,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowCircleLeft, cilSitemap, cilUserPlus, cilBank, cilHome } from '@coreui/icons'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import UserFields from '../../../layout/UserFields'
import VendorFields from '../../../layout/VendorFields'
import MemberFields from '../../../layout/MemberFields'

const roleMeta = {
  user: { title: 'User', subtitle: 'Create a standard user account', icon: cilUserPlus, bg: '#F0FFF4' },
  vendor: { title: 'Vendor', subtitle: 'Register as a vendor to sell on the platform', icon: cilSitemap, bg: '#F7F7FF' },
  member: { title: 'Member', subtitle: 'Membership account with benefits', icon: cilBank, bg: '#FFF7F0' },
}

const Register = () => {
  const [searchParams] = useSearchParams()
  const roleFromUrl = searchParams.get('role') || 'user'
  const [userRole, setUserRole] = useState(roleFromUrl)
  const [toasts, setToasts] = useState([])
  const navigate = useNavigate()
  
  // Memoize empty object so it doesn't change on every render
  const emptyInitialData = useMemo(() => ({}), [])

  // onSave called by child forms after successful creation
  const handleSuccess = (createdUser) => {
    console.log('✅ Registration Success! Created user:', createdUser)
    
    // show toast with success message
    const newToast = {
      id: Date.now(),
      title: '✅ Account Created Successfully',
      body: `Your ${userRole} account has been created successfully! Redirecting to login...`,
      color: 'success',
    }
    
    setToasts([...toasts, newToast])

    localStorage.removeItem('authToken')
    localStorage.removeItem('token')
    localStorage.removeItem('userToken')
    localStorage.removeItem('isLoggedIn')
    localStorage.removeItem('userInfo')

    // Redirect to login after showing the success message.
    setTimeout(() => {
      navigate('/login', { replace: true })
    }, 2000)
  }

  return (
    <div
      className="min-vh-100 d-flex align-items-center"
      style={{
        background:
          'radial-gradient(1000px 400px at 10% 10%, rgba(255,255,255,0.04), transparent), linear-gradient(135deg,#647dee 0%,#9b5cf6 100%)',
      }}
    >
      {/* toast area - OUTSIDE container for top positioning */}
      <CToaster position="top-start" style={{ position: 'fixed', top: '20px', left: '20px', zIndex: 9999 }}>
        {toasts.map((toast) => (
          <CToast key={toast.id} autohide={false} visible={true} color={toast.color}>
            <CToastHeader closeButton={true}>{toast.title}</CToastHeader>
            <CToastBody>{toast.body}</CToastBody>
          </CToast>
        ))}
      </CToaster>

      <style>{`
        .register-panel {
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 20px 60px rgba(6,10,28,0.35);
          background: linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.96));
        }
        .left-side {
          background: linear-gradient(180deg, rgba(102,126,234,0.08), rgba(118,75,162,0.06));
          padding: 2.4rem;
          min-height: 360px;
        }
        .role-pill {
          border-radius: 999px;
          padding: 0.5rem 0.9rem;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          transition: all .18s ease;
        }
        .role-pill.active {
          background: linear-gradient(90deg,#667eea,#764ba2);
          color: white;
          transform: translateY(-3px);
          box-shadow: 0 8px 18px rgba(102,126,234,0.18);
        }
        .role-pill.inactive {
          background: rgba(255,255,255,0.7);
          color: #444;
        }
        .role-pill .icon {
          display:inline-flex;
          width: 28px;
          height: 28px;
          align-items:center;
          justify-content:center;
          border-radius:8px;
          background: rgba(255,255,255,0.6);
        }
        .left-cta {
          margin-top: 1.25rem;
        }
        @media (max-width: 991px) {
          .left-side {
            padding: 1.25rem;
          }
        }
      `}</style>

      <CContainer>
        <CRow className="justify-content-center">
          <CCol lg={10} xl={9}>
            <div className="register-panel d-flex flex-column flex-lg-row">
              {/* LEFT INFO PANEL */}
              <div className="left-side flex-shrink-0 col-lg-5 d-flex flex-column justify-content-between">
                <div>
                  <h2 style={{ marginBottom: 6, color: '#1f2d5e' }}>Create your account</h2>
                  <p style={{ marginBottom: 18, color: '#4b5568' }}>
                    Quick registration & onboard flow. Choose the role to get started — we’ll guide you through the necessary steps.
                  </p>

                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    {Object.keys(roleMeta).map((r) => {
                      const active = userRole === r
                      return (
                        <div
                          key={r}
                          className={`role-pill ${active ? 'active' : 'inactive'}`}
                          onClick={() => setUserRole(r)}
                          role="button"
                          aria-pressed={active}
                        >
                          <span className="icon" style={{ background: active ? 'rgba(255,255,255,0.12)' : undefined }}>
                            <CIcon icon={roleMeta[r].icon} />
                          </span>
                          <span style={{ fontSize: 14 }}>{roleMeta[r].title}</span>
                        </div>
                      )
                    })}
                  </div>

                  <div className="left-cta">
                    <small style={{ color: '#6b7280' }}>
                      Tip: For vendors we ask for additional documents and bank details during registration.
                    </small>
                    <div style={{ marginTop: 14, display: 'flex', gap: 10, flexDirection: 'column' }}>
                      <Link to="/login" className="btn btn-primary" style={{ width: '100%', textAlign: 'center' }}>
                        <CIcon icon={cilArrowCircleLeft} className="me-2" />
                        Go to Login Page
                      </Link>
                      <Link to="/" className="btn btn-outline-secondary" style={{ width: '100%', textAlign: 'center' }}>
                        <CIcon icon={cilHome} className="me-2" />
                        Back to Home
                      </Link>
                    </div>
                  </div>
                </div>

                {/* small footer area */}
                <div style={{ marginTop: 16, fontSize: 13, color: '#6b7280' }}>
                  By creating an account you agree to our <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.
                </div>
              </div>

              {/* RIGHT FORM PANEL */}
              <div style={{ flex: 1, padding: 22 }}>
                <CCard style={{ border: 'none', boxShadow: 'none' }}>
                  <CCardBody style={{ padding: 0 }}>
                    {/* subtle header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                      <div>
                        <h4 style={{ margin: 0 }}>{roleMeta[userRole].title} signup</h4>
                        <small style={{ color: '#6b7280' }}>{roleMeta[userRole].subtitle}</small>
                      </div>

                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <CAvatar color="transparent" size="lg">
                          <CIcon icon={roleMeta[userRole].icon} size="lg" />
                        </CAvatar>
                      </div>
                    </div>

                    {/* form area (child components) */}
                    <div style={{ marginTop: 6 }}>
                      {userRole === 'user' && <UserFields initialData={emptyInitialData} onSave={handleSuccess} />}
                      {userRole === 'vendor' && <VendorFields initialData={emptyInitialData} onSave={handleSuccess} />}
                      {userRole === 'member' && <MemberFields initialData={emptyInitialData} onSave={handleSuccess} />}
                    </div>
                  </CCardBody>
                </CCard>
              </div>
            </div>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default Register

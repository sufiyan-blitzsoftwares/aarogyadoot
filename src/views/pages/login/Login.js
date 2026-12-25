// import React, { useRef, useState } from 'react';
// import { Link, useNavigate } from 'react-router-dom';
// import Cookies from 'js-cookie';
// import axios from 'axios';
// import {
//   CAlert,
//   CButton,
//   CCard,
//   CCardBody,
//   CCardGroup,
//   CCol,
//   CContainer,
//   CForm,
//   CFormInput,
//   CInputGroup,
//   CInputGroupText,
//   CRow,
//   CSpinner,
// } from '@coreui/react';
// import CIcon from '@coreui/icons-react';
// import { cilArrowCircleRight, cilLockLocked, cilMobile, cilUserPlus } from '@coreui/icons';

// const Login = () => {
//   const mobileNumberRef = useRef();
//   const passwordRef = useRef();
//   const [errors, setErrors] = useState({});
//   const navigate = useNavigate();
//   const [isSubmit, setIsSubmit] = useState(false);

//   const handleLoginClick = async (e) => {
//     e.preventDefault();
//     setIsSubmit(true);

//     const mobileNumber = mobileNumberRef.current.value;
//     const password = passwordRef.current.value;

//     const newErrors = {};
//     if (!mobileNumber) newErrors.mobileNumber = true;
//     if (!password) newErrors.password = true;
//     setErrors(newErrors);

//     if (Object.keys(newErrors).length > 0) {
//       setIsSubmit(false);
//       return;
//     }
//     try {

//       const response = await axios.post(`${import.meta.env.VITE_API_URL}login.php`, {
//         // const response = await axios.post(`http://localhost:8080/aarogyadoot/api/login.php`, {

//         mobileNumber: mobileNumber,
//         password: password,
//       });

//       if (response.data.success) {
//         const userInfo = response.data.user;

//         // Cookies.set('userInfo', JSON.stringify(userInfo), { expires: 365 });
//         localStorage.setItem("userInfo", JSON.stringify(userInfo));

//         location.reload();
//         console.log(userInfo)
//       } else {
//         setErrors({ form: response.data.message || 'Invalid login credentials' });
//       }
//       setIsSubmit(false);

//     } catch (err) {
//       setIsSubmit(false);
//       setErrors({ form: 'An error occurred during login' });
//     }
//   };

//   return (
//     <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center bg-login">
//       <CContainer>
//         <CRow className="justify-content-center">
//           <CCol md={8}>
//             <CCardGroup>
//               <CCard className="p-4">
//                 <CCardBody>
//                   <CForm>
//                     <h1>Login</h1>
//                     <p className="text-body-secondary">Sign In to your account</p>
//                     <CInputGroup className="mb-3">
//                       <CInputGroupText>
//                         <CIcon icon={cilMobile} />
//                       </CInputGroupText>
//                       <CFormInput
//                         type="number"
//                         placeholder="Mobile Number"
//                         ref={mobileNumberRef}
//                         autoComplete="mobileNumber"
//                         invalid={!!errors.mobileNumber}
//                       />
//                     </CInputGroup>
//                     <CInputGroup className="mb-4">
//                       <CInputGroupText>
//                         <CIcon icon={cilLockLocked} />
//                       </CInputGroupText>
//                       <CFormInput
//                         type="password"
//                         placeholder="Password"
//                         ref={passwordRef}
//                         autoComplete="current-password"
//                         invalid={!!errors.password}
//                       />
//                     </CInputGroup>
//                     <CRow>
//                       <CCol xs={6}>
//                         <CButton disabled={isSubmit ? true : false} onClick={handleLoginClick} color="primary" className="px-4">
//                           <CIcon icon={cilArrowCircleRight} /> Login {isSubmit && (
//                             <CSpinner size='sm' color="default" variant="grow" />
//                           )}
//                         </CButton>
//                       </CCol>
//                     </CRow>

//                     {errors.form && <><br /><CAlert color="danger">{errors.form}</CAlert></>}
//                   </CForm>
//                 </CCardBody>
//               </CCard>
//               <CCard className="text-white bg-primary py-5">
//                 <CCardBody className="text-center">
//                   <div>
//                     <h2>Sign up</h2>
//                     <p>
//                       Join Aarogya Doot to access nearby Vendor, ambulance services, and more. Whether you're a user or a hospital, register now to stay connected with essential health services.
//                     </p>
//                     <Link to="/register">
//                       <CButton color="light" className="mt-3" active tabIndex={-1}>
//                         <CIcon icon={cilUserPlus} /> Register Now!
//                       </CButton>
//                     </Link>
//                   </div>
//                 </CCardBody>
//               </CCard>
//             </CCardGroup>
//           </CCol>
//         </CRow>
//       </CContainer>
//     </div>
//   );
// };

// export default Login;

import React, { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Cookies from 'js-cookie';
import axios from 'axios';
import {
  CAlert,
  CButton,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CRow,
  CSpinner,
} from '@coreui/react';



const Login = () => {
  const mobileNumberRef = useRef();
  const passwordRef = useRef();
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();
  const [isSubmit, setIsSubmit] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /* 🔙 BACK BUTTON HANDLER */
  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1); // go to previous page
    } else {
      navigate('/'); // fallback to dashboard
    }
  };

  const handleLoginClick = async (e) => {
    e.preventDefault();
    setIsSubmit(true);

    const mobileNumber = mobileNumberRef.current.value;
    const password = passwordRef.current.value;

    const newErrors = {};
    if (!mobileNumber) newErrors.mobileNumber = true;
    if (!password) newErrors.password = true;
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setIsSubmit(false);
      return;
    }
    try {

      const response = await axios.post(`${import.meta.env.VITE_API_URL}login.php`, {
        // const response = await axios.post(`http://localhost:8080/aarogyadoot/api/login.php`, {

        mobileNumber: mobileNumber,
        password: password,
      });

      if (response.data.success) {
        const userInfo = response.data.user;

        // Cookies.set('userInfo', JSON.stringify(userInfo), { expires: 365 });
        localStorage.setItem("userInfo", JSON.stringify(userInfo));

        // Redirect based on user role using navigate (React Router)
        let redirectPath = '/';
        if (userInfo.userRole === 'user') {
          redirectPath = '/user/dashboard';
        } else if (userInfo.userRole === 'admin') {
          redirectPath = '/';
        } else if (userInfo.userRole === 'member') {
          // Always land on simple member profile first.
          redirectPath = '/member-dashboard'
        } else if (userInfo.userRole === 'vendor') {
          redirectPath = '/';
        }

        // Use React Router navigate instead of window.location.href
        navigate(redirectPath, { replace: true });
        console.log(userInfo, "Redirecting to:", redirectPath)
      } else {
        setErrors({ form: response.data.message || 'Invalid login credentials' });
        setIsSubmit(false);
      }

    } catch (err) {
      setIsSubmit(false)
      const isNetwork =
        err.code === 'ERR_NETWORK' || err.message === 'Network Error' || !err.response
      const msg = isNetwork
        ? `Network error — cannot reach API. Redeploy with correct VITE_API_URL (live site needs https://…/API/, not localhost).`
        : err.response?.data?.message || err.message || 'An error occurred during login'
      setErrors({ form: msg })
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #e0f2f1 0%, #b2dfdb 100%)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      position: 'relative'
    }}>
      <CContainer>
        <CRow className="justify-content-center">
          <CCol xs={12} sm={10} md={8} lg={5}>
            {/* Login Card */}
            <div style={{
              background: 'white',
              borderRadius: '16px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
              padding: '30px 35px',
              maxWidth: '450px',
              margin: '0 auto',
              position: 'relative' // ✅ REQUIRED

            }}>
              <button
                onClick={handleBack}
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '16px',
                  background: '#f1f5f9',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '6px 12px',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  color: '#000000',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                ← Back
              </button>


              {/* Login Header */}
              <div style={{ marginBottom: '30px' }}>
                <h1 style={{
                  fontSize: '2rem',
                  fontWeight: '600',
                  color: '#1e293b',
                  marginBottom: '8px'
                }}>
                  Login
                </h1>
                <p style={{
                  color: '#64748b',
                  fontSize: '0.95rem',
                  margin: 0
                }}>
                  Sign in using your mobile number and password.
                </p>
              </div>

              <CForm onSubmit={handleLoginClick}>
                {/* Mobile Number Input */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={{
                    display: 'block',
                    color: '#1e293b',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    marginBottom: '8px'
                  }}>
                    Mobile number
                  </label>
                  <CFormInput
                    type="tel"
                    placeholder="Enter 10-digit mobile"
                    ref={mobileNumberRef}
                    autoComplete="tel"
                    maxLength={10}
                    onInput={(e) => {
                      e.target.value = e.target.value.replace(/[^0-9]/g, '');
                    }}
                    invalid={!!errors.mobileNumber}
                    style={{
                      padding: '12px 14px',
                      fontSize: '0.95rem',
                      background: '#f8fafc',
                      border: errors.mobileNumber ? '2px solid #ef4444' : '1px solid #e2e8f0',
                      borderRadius: '8px'
                    }}
                  />
                  {errors.mobileNumber && (
                    <small style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>
                      Mobile number is required
                    </small>
                  )}
                </div>

                {/* Password Input */}
                <div style={{ marginBottom: '24px' }}>
                  <label style={{
                    display: 'block',
                    color: '#1e293b',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    marginBottom: '8px'
                  }}>
                    Password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <CFormInput
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Password"
                      ref={passwordRef}
                      autoComplete="current-password"
                      invalid={!!errors.password}
                      style={{
                        padding: '12px 14px',
                        fontSize: '0.95rem',
                        background: '#f8fafc',
                        border: errors.password ? '2px solid #ef4444' : '1px solid #e2e8f0',
                        borderRadius: '8px',
                        paddingRight: '42px'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '1.2rem',
                        color: '#64748b',
                        padding: '0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                  </div>
                  {errors.password && (
                    <small style={{ color: '#ef4444', fontSize: '0.85rem', marginTop: '4px', display: 'block' }}>
                      Password is required
                    </small>
                  )}
                </div>

                {/* Proceed Button */}
                <CButton
                  type="submit"
                  disabled={isSubmit}
                  style={{
                    width: '100%',
                    padding: '14px',
                    background: '#0d9488',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    color: 'white',
                    transition: 'all 0.3s ease',
                    cursor: isSubmit ? 'not-allowed' : 'pointer',
                    opacity: isSubmit ? 0.7 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!isSubmit) e.target.style.background = '#0f766e';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.background = '#0d9488';
                  }}
                >
                  {isSubmit ? (
                    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <CSpinner size='sm' style={{ marginRight: '8px' }} />
                      Processing...
                    </span>
                  ) : (
                    'Proceed'
                  )}
                </CButton>

                {/* Error Alert */}
                {errors.form && (
                  <div style={{ marginTop: '16px' }}>
                    <CAlert
                      color="danger"
                      style={{
                        borderRadius: '8px',
                        fontSize: '0.9rem',
                        padding: '12px 16px'
                      }}
                    >
                      {errors.form}
                    </CAlert>
                  </div>
                )}

                {/* Register Link */}
                <div style={{
                  marginTop: '24px',
                  textAlign: 'center'
                }}>
                  <Link
                    to="/register"
                    style={{
                      color: '#0d9488',
                      textDecoration: 'none',
                      fontSize: '0.95rem',
                      fontWeight: '600',
                      transition: 'color 0.3s ease'
                    }}
                    onMouseEnter={(e) => e.target.style.color = '#0f766e'}
                    onMouseLeave={(e) => e.target.style.color = '#0d9488'}
                  >
                    New user? Register
                  </Link>
                </div>
              </CForm>
            </div>
          </CCol>
        </CRow>
      </CContainer>

      {/* Responsive Styles */}
      <style>{`
        @media (max-width: 576px) {
          h1 {
            font-size: 1.75rem !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;
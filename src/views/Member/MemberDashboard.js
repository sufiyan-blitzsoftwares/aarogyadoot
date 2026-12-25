import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CAlert,
  CCard,
  CCardBody,
  CContainer,
  CRow,
  CCol,
} from '@coreui/react'
import { AppFooter, AppHeader, AppSidebar } from '../../components'
import navigation from '../../_nav'
import UserCounts from './UserCounts'
import MemberCard from './MemberCard'
import { MEMBER_PROFILE_TAB_KEYS } from '../../utils/memberDashboardView'

const responsiveStyles = `
  /* Professional Card Styling */
  .member-card { 
    background: #fff; 
    border-radius: 16px; 
    box-shadow: 0 8px 32px rgba(249, 180, 45, 0.08);
    overflow: hidden;
    margin-bottom: 20px;
    border: 1px solid rgba(249, 180, 45, 0.1);
    transition: all 0.3s ease;
  }
  
  .member-card:hover {
    box-shadow: 0 12px 40px rgba(249, 180, 45, 0.12);
    transform: translateY(-2px);
  }

  .member-header { 
    background: linear-gradient(
  135deg,
  rgba(13, 180, 185, 1),
  rgba(2, 107, 142, 1) 100%
);

    color: white; 
    padding: 24px 28px;
    display: flex;
    align-items: center; 
    justify-content: space-between;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    flex-wrap: wrap;
    gap: 12px;
  }

  .member-title { 
    font-size: 1.5rem; 
    font-weight: 800; 
    letter-spacing: 0.3px;
    margin: 0;
    flex: 1;
  }

  .member-tabs {
    display: flex;
    gap: 0;
    border-bottom: 2px solid #e5e7eb;
  }

  .member-tab {
    padding: 14px 24px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    color: #64748b;
    border-bottom: 3px solid transparent;
    transition: all 0.3s ease;
    background: #f8fafc;
  }

.member-tab:hover {
  color: rgba(2, 107, 142, 1);
  background: rgba(13, 180, 185, 0.12);
}

.member-tab.active {
  color: rgba(2, 107, 142, 1);
  border-bottom: 2px solid transparent;
  border-image: linear-gradient(
    135deg,
    rgba(13, 180, 185, 1),
    rgba(2, 107, 142, 1)
  ) 1;
  background: #ffffff;
}



  /* Grid Layout */
  .member-grid { 
    display: grid; 
    grid-template-columns: 1fr 1fr 1fr; 
    gap: 24px; 
    padding: 28px;
    align-items: stretch;
  }

  .member-profile { 
    display: flex; 
    gap: 20px; 
    align-items: flex-start;
  }

.member-avatar { 
  width: 120px; 
  height: 120px; 
  border-radius: 50%; 
  background: linear-gradient(
    135deg,
    rgba(13, 180, 185, 1),
    rgba(2, 107, 142, 1)
  );
  color: #ffffff; 
  display: flex; 
  align-items: center; 
  justify-content: center; 
  font-weight: 800; 
  font-size: 2.8rem; 
  box-shadow:
    0 12px 30px rgba(13, 180, 185, 0.35),
    0 0 0 6px rgba(13, 180, 185, 0.08);
  border: 5px solid rgba(13, 180, 185, 0.15);
  flex-shrink: 0;
}


  .member-basic { 
    display: flex; 
    flex-direction: column; 
    gap: 8px; 
    flex: 1;
  }

  .member-name { 
    margin: 0; 
    font-size: 1.3rem; 
    font-weight: 800; 
    color: #0f172a; 
    line-height: 1.3;
  }

  .member-subtitle {
    font-size: 0.9rem;
    color: #64748b;
    font-weight: 500;
  }

  .member-pills { 
    display: flex; 
    gap: 8px; 
    flex-wrap: wrap; 
    margin-top: 8px;
  }

  .member-pill { 
  background: linear-gradient(
    135deg,
    rgba(13, 180, 185, 0.14),
    rgba(2, 107, 142, 0.18)
  );
  color: rgba(2, 107, 142, 1); 
  padding: 6px 14px; 
  border-radius: 20px; 
  font-weight: 600; 
  font-size: 0.8rem; 
  border: 1px solid rgba(13, 180, 185, 0.45);
  box-shadow: 0 2px 8px rgba(13, 180, 185, 0.18);
}


  .member-card-item { 
    background: linear-gradient(180deg, #f8fafb 0%, #ffffff 100%);
    border: 1px solid #e2e8f0; 
    border-radius: 14px; 
    padding: 20px; 
    box-shadow: 0 4px 12px rgba(249, 180, 45, 0.03);
    transition: all 0.3s ease;
  }

.member-card-item:hover { 
  box-shadow: 0 12px 30px rgba(2, 107, 142, 0.22);
  transform: translateY(-3px);
  border-color: rgba(13, 180, 185, 0.7);
}


  .member-label { 
    font-weight: 800; 
    color: #0f172a; 
    margin-bottom: 12px; 
    display: flex; 
    align-items: center; 
    gap: 8px; 
    font-size: 0.95rem;
  }

  .member-value p { 
    margin: 0 0 6px 0; 
    color: #475569; 
    line-height: 1.6;
    font-size: 0.95rem;
  }

  .member-value p:last-child { 
    margin-bottom: 0;
  }

  .member-stack { 
    display: flex; 
    flex-direction: column; 
    gap: 16px; 
    height: 100%;
  }

  .member-badge { 
    padding: 8px 16px; 
    border-radius: 20px; 
    font-weight: 700; 
    font-size: 0.9rem; 
    display: inline-block;
    box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  }

  .status-active {
    background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
    color: #0c4a6e;
    border: 1px solid #7dd3fc;
  }

  .status-inactive {
    background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
    color: #991b1b;
    border: 1px solid #fca5a5;
  }

  /* Edit Form Styles */
  .edit-form-container {
    padding: 28px;
  }

  .form-section {
    margin-bottom: 28px;
  }

  .form-section-title {
    font-size: 1.1rem;
    font-weight: 800;
    color: #0f172a;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 2px solid #e5e7eb;
  }

  .form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .form-grid-full {
    grid-column: 1 / -1;
  }

  .form-group {
    display: flex;
    flex-direction: column;
  }

  .form-group label {
    font-weight: 600;
    color: #0f172a;
    margin-bottom: 6px;
    font-size: 0.9rem;
  }

  .form-group input,
  .form-group select {
    padding: 10px 12px;
    border: 1px solid #e2e8f0;
    border-radius: 8px;
    font-size: 0.95rem;
    transition: all 0.3s ease;
  }

 .form-group input:focus,
.form-group select:focus {
  outline: none;
  border-color: rgba(13, 180, 185, 1);
box-shadow: 0 0 0 3px rgba(13, 180, 185, 0.18);
}


  .form-buttons {
    display: flex;
    gap: 12px;
    margin-top: 24px;
    justify-content: flex-end;
  }

  .btn-save {
  background: linear-gradient(
    135deg,
    rgba(13, 180, 185, 1),
    rgba(2, 107, 142, 1)
  );
  color: #ffffff;
  border: none;
  padding: 10px 28px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: 
    transform 0.25s ease,
    box-shadow 0.25s ease,
    filter 0.25s ease;
}

.btn-save:hover {
  transform: translateY(-2px);
  filter: brightness(1.05);
  box-shadow: 0 10px 24px rgba(13, 180, 185, 0.35);
}

.btn-save:active {
  transform: translateY(0);
  box-shadow: 0 6px 14px rgba(2, 107, 142, 0.35);
}


  .btn-cancel {
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
    padding: 10px 28px;
    border-radius: 8px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
  }

  .btn-cancel:hover {
    background: #e2e8f0;
  }

  /* Responsive */
  @media (max-width: 1200px) {
    .member-grid { 
      grid-template-columns: 1fr 1fr; 
      gap: 20px;
      padding: 20px;
    }
    
    .member-avatar {
      width: 100px;
      height: 100px;
      font-size: 2.4rem;
    }
  }

  @media (max-width: 992px) {
    .member-grid { 
      grid-template-columns: 1fr; 
      gap: 16px; 
      padding: 16px;
    }

    .member-avatar { 
      width: 90px; 
      height: 90px; 
      font-size: 2rem;
    }

    .member-name { 
      font-size: 1.1rem;
    }

    .form-grid {
      grid-template-columns: 1fr;
    }
  }

  @media (max-width: 768px) {
    .member-grid { 
      gap: 12px; 
      padding: 12px;
    }

    .member-avatar { 
      width: 80px; 
      height: 80px; 
      font-size: 1.8rem;
    }

    .member-name { 
      font-size: 1rem;
    }

    .member-card-item { 
      padding: 14px;
    }

    .member-header {
      padding: 16px 20px;
      justify-content: space-between;
    }

    .member-title {
      font-size: 1.2rem;
      flex: 1;
    }

    .member-header button {
      padding: 8px 16px !important;
      font-size: 0.85rem !important;
    }

    .member-tabs {
      flex-wrap: wrap;
    }

    .member-tab {
      flex: 1;
      padding: 12px 16px;
      font-size: 0.85rem;
    }
  }

  @media (max-width: 576px) {
    .member-card { 
      border-radius: 12px;
    }

    .member-grid { 
      gap: 10px; 
      padding: 10px;
    }

    .member-avatar { 
      width: 70px; 
      height: 70px; 
      font-size: 1.5rem;
    }

    .member-name { 
      font-size: 0.95rem;
    }

    .member-pills { 
      gap: 4px;
    }

    .member-pill { 
      padding: 4px 10px; 
      font-size: 0.7rem;
    }

    .member-card-item { 
      padding: 10px;
    }

    .member-label { 
      font-size: 0.85rem; 
      margin-bottom: 6px;
    }

    .member-header {
      padding: 14px 16px;
      gap: 10px;
    }

    .member-title {
      font-size: 1rem;
      flex: 1;
    }

    .member-header button {
      padding: 6px 12px !important;
      font-size: 0.75rem !important;
      min-width: fit-content;
    }

    .form-buttons {
      flex-direction: column;
    }

    .btn-save,
    .btn-cancel {
      width: 100%;
    }
  }
`

if (typeof document !== 'undefined') {
  const s = document.createElement('style')
  s.textContent = responsiveStyles
  document.head.appendChild(s)
}

export default function MemberDashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const memberNavigation = navigation
    .filter((item) => item?.name !== 'Vendors')
    .map((item) =>
      item?.name === 'Dashboard'
        ? { ...item, to: '/member-dashboard?tab=view' }
        : item?.name === 'Edit Profile'
          ? { ...item, to: '/member-dashboard?tab=edit' }
          : item,
    )
  const [showMessage, setShowMessage] = useState('')
  const [activeTab, setActiveTab] = useState(() => {
    try {
      const params = new URLSearchParams(window.location.search)
      const tab = params.get('tab')
      return tab && MEMBER_PROFILE_TAB_KEYS.includes(tab) ? tab : 'view'
    } catch (e) {
      return 'view'
    }
  })
  const [member, setMember] = useState(userInfo.extraDetails || {})
  const [editFormData, setEditFormData] = useState(() => ({ ...(userInfo.extraDetails || {}) }))
  const [loadingAddress, setLoadingAddress] = useState(false)

  useEffect(() => {
    const loginId = userInfo.extraDetails?.login_id || userInfo.login_id
    if (!loginId) return

    let cancelled = false

    const loadMemberProfile = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}get-member-profile.php`, {
          params: { login_id: loginId },
        })

        const profile = response.data?.member
        if (!cancelled && profile) {
          setMember(profile)
          setEditFormData(profile)

          const updatedUserInfo = {
            ...userInfo,
            extraDetails: {
              ...(userInfo.extraDetails || {}),
              ...profile,
            },
          }
          localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo))
        }
      } catch (error) {
        console.error('Error loading member profile:', error)
      }
    }

    loadMemberProfile()

    return () => {
      cancelled = true
    }
  }, [userInfo.login_id, userInfo.extraDetails?.login_id])

  const goTab = (tab) => {
    if (!MEMBER_PROFILE_TAB_KEYS.includes(tab)) return
    setActiveTab(tab)
    navigate(`/member-dashboard?tab=${tab}`, { replace: true })
  }

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const tab = params.get('tab')
    if (tab && MEMBER_PROFILE_TAB_KEYS.includes(tab)) {
      setActiveTab(tab)
    }
  }, [location.search])

  useEffect(() => {
    if (activeTab === 'edit') {
      setEditFormData({ ...member })
    }
  }, [activeTab, member])

  useEffect(() => {
    console.log('Member Info:', member)
  }, [member])

  const getMemberCreatedDate = () => {
    let dateField = member.added_at || member.createdAt || member.created_at
    if (dateField) {
      const date = new Date(dateField)
      const day = String(date.getDate()).padStart(2, '0')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const year = date.getFullYear()
      return `${day}-${month}-${year}`
    }
    return 'N/A'
  }

  const getDesignationName = (key) => {
    const map = {
      cmd: 'Chief Managing Director',
      md: 'Managing Director',
      tl: 'Team Leader',
      tc: 'Team Coordinator',
      dc: 'District Coordinator',
      am: 'Area Manager',
      aarogyadoot: 'AarogyaDoot Member',
    }
    return map[key?.toLowerCase()] || key || 'Member'
  }

  const isActive = member.status?.toLowerCase() === 'active'
  const visibleAarogyadootId =
    isActive ? member.aarogyadootIdNumber || userInfo.extraDetails?.aarogyadootIdNumber : ''

  const handleEditChange = (e) => {
    const { name, value } = e.target
    setEditFormData({
      ...editFormData,
      [name]: value,
    })
  }

  useEffect(() => {
    if (activeTab !== 'edit') return

    const pin = String(editFormData.pinCode || '').trim()
    if (!/^\d{6}$/.test(pin)) return

    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        setLoadingAddress(true)
        const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`)
        const data = await response.json()
        if (cancelled) return

        const addressDetails = data?.[0]?.PostOffice?.[0]
        if (!addressDetails) return

        setEditFormData((prev) => ({
          ...prev,
          taluka: addressDetails.Block || prev.taluka || '',
          district: addressDetails.District || prev.district || '',
          city: addressDetails.District || addressDetails.Block || prev.city || '',
          state: addressDetails.State || prev.state || '',
        }))
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching pincode details:', error)
        }
      } finally {
        if (!cancelled) {
          setLoadingAddress(false)
        }
      }
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [activeTab, editFormData.pinCode])

  const handleSaveProfile = async () => {
    try {
      const updatedUserInfo = {
        ...userInfo,
        extraDetails: editFormData,
      }
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo))

      setMember(editFormData)
      setActiveTab('view')
      navigate('/member-dashboard?tab=view', { replace: true })
      setShowMessage('✅ Profile updated successfully!')

      setTimeout(() => setShowMessage(''), 3000)
      console.log('Profile saved:', editFormData)
    } catch (error) {
      setShowMessage('❌ Error updating profile')
      console.error(error)
    }
  }

  return (
    <div>
      <AppSidebar navigation={memberNavigation} />
      <div className="wrapper d-flex flex-column min-vh-100">
        <AppHeader />
        <div className="body flex-grow-1" style={{ background: '#f8f9fa' }}>
          <CContainer className="py-4">
            <CRow className="justify-content-center">
              <CCol lg={12}>
                {showMessage && (
                  <CAlert
                    color={showMessage.includes('✅') ? 'success' : 'danger'}
                    dismissible
                    onDismiss={() => setShowMessage('')}
                  >
                    {showMessage}
                  </CAlert>
                )}

                <CCard className="member-card">
                  <div className="member-header">
                    <h2 className="member-title">👤 Member Profile</h2>
                    <button
                      className="btn-save"
                      style={{
                        background: activeTab === 'edit' ? '#ef4444' : '#0DB4B9',
                        padding: '10px 24px',
                        fontSize: '0.9rem',
                        borderRadius: '6px',
                        marginLeft: 'auto',
                        whiteSpace: 'nowrap',
                      }}
                      onClick={() => goTab(activeTab === 'edit' ? 'view' : 'edit')}
                    >
                      {activeTab === 'edit' ? '✕ Cancel Edit' : '✏️ Edit Profile'}
                    </button>
                  </div>

                  <div className="member-tabs">
                    <div
                      className={`member-tab ${activeTab === 'view' ? 'active' : ''}`}
                      onClick={() => goTab('view')}
                    >
                      📋 View Profile
                    </div>
                    <div
                      className={`member-tab ${activeTab === 'edit' ? 'active' : ''}`}
                      onClick={() => goTab('edit')}
                    >
                      ✏️ Edit Profile
                    </div>
                    <div
                      className={`member-tab ${activeTab === 'card' ? 'active' : ''}`}
                      onClick={() => goTab('card')}
                    >
                      🎫 Member Card
                    </div>
                    <div
                      className={`member-tab ${activeTab === 'docs' ? 'active' : ''}`}
                      onClick={() => goTab('docs')}
                    >
                      📄 Downloads
                    </div>
                  </div>

                  <CCardBody>
                    {activeTab === 'view' && (
                      <div className="member-grid">
                        <div>
                          <div className="member-profile">
                            <div className="member-avatar">
                              {(member.firstName || 'M').charAt(0).toUpperCase()}
                            </div>
                            <div className="member-basic">
                              <h4 className="member-name">
                                {member.firstName || 'Member'} {member.lastName || ''}
                              </h4>
                              <div className="member-subtitle">
                                {getDesignationName(member.designation)}
                              </div>
                              <div className="member-pills">
                                <div className="member-pill">
                                  🆔 ID:{' '}
                                  {visibleAarogyadootId || 'Pending Approval'}
                                </div>
                                <div className="member-pill">
                                  📅 Joined: {getMemberCreatedDate()}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="member-card-item">
                            <div className="member-label">📞 Contact Information</div>
                            <div className="member-value">
                              <p>
                                <strong>Phone:</strong> {member.mobileNumber || 'N/A'}
                              </p>
                              <p>
                                <strong>Email:</strong> {member.email || 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <div className="member-stack">
                            <div className="member-card-item">
                              <div className="member-label">{isActive ? '✅' : '⛔'} Status</div>
                              <div className="member-value">
                                <span
                                  className={`member-badge ${isActive ? 'status-active' : 'status-inactive'}`}
                                >
                                  {member.status || 'N/A'}
                                </span>
                              </div>
                            </div>

                            <div className="member-card-item">
                              <div className="member-label">📍 Location</div>
                              <div className="member-value">
                                <p>
                                  {member.addressLine1 || 'N/A'}
                                  {member.addressLine2 ? `, ${member.addressLine2}` : ''}
                                  {member.district ? `, ${member.district}` : ''}
                                  {member.state ? `, ${member.state}` : ''}
                                </p>
                                <p>
                                  <strong>Pin Code:</strong> {member.pinCode || 'N/A'}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeTab === 'edit' && (
                      <div className="edit-form-container">
                        <div className="form-section">
                          <h4 className="form-section-title">Personal Information</h4>
                          <div className="form-grid">
                            <div className="form-group">
                              <label>First Name</label>
                              <input
                                type="text"
                                name="firstName"
                                value={editFormData.firstName || ''}
                                onChange={handleEditChange}
                                placeholder="Enter first name"
                              />
                            </div>
                            <div className="form-group">
                              <label>Last Name</label>
                              <input
                                type="text"
                                name="lastName"
                                value={editFormData.lastName || ''}
                                onChange={handleEditChange}
                                placeholder="Enter last name"
                              />
                            </div>
                            <div className="form-group">
                              <label>Email</label>
                              <input
                                type="email"
                                name="email"
                                value={editFormData.email || ''}
                                onChange={handleEditChange}
                                placeholder="Enter email"
                              />
                            </div>
                            <div className="form-group">
                              <label>Mobile Number</label>
                              <input
                                type="tel"
                                name="mobileNumber"
                                value={editFormData.mobileNumber || ''}
                                onChange={handleEditChange}
                                placeholder="Enter phone number"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="form-section">
                          <h4 className="form-section-title">Address Information</h4>
                          <div className="form-grid">
                            <div className="form-group form-grid-full">
                              <label>Address Line 1</label>
                              <input
                                type="text"
                                name="addressLine1"
                                value={editFormData.addressLine1 || ''}
                                onChange={handleEditChange}
                                placeholder="Enter street address"
                              />
                            </div>
                            <div className="form-group form-grid-full">
                              <label>Address Line 2 (Village/Town)</label>
                              <input
                                type="text"
                                name="addressLine2"
                                value={editFormData.addressLine2 || ''}
                                onChange={handleEditChange}
                                placeholder="Enter village or town name"
                              />
                            </div>
                            <div className="form-group">
                              <label>Taluka</label>
                              <input
                                type="text"
                                name="taluka"
                                value={editFormData.taluka || ''}
                                onChange={handleEditChange}
                                placeholder="Enter taluka"
                              />
                            </div>
                            <div className="form-group">
                              <label>District</label>
                              <input
                                type="text"
                                name="district"
                                value={editFormData.district || ''}
                                onChange={handleEditChange}
                                placeholder="Enter district"
                              />
                            </div>
                            <div className="form-group">
                              <label>City</label>
                              <input
                                type="text"
                                name="city"
                                value={editFormData.city || ''}
                                onChange={handleEditChange}
                                placeholder="Enter city"
                              />
                            </div>
                            <div className="form-group">
                              <label>State</label>
                              <input
                                type="text"
                                name="state"
                                value={editFormData.state || ''}
                                onChange={handleEditChange}
                                placeholder="Enter state"
                              />
                            </div>
                            <div className="form-group">
                              <label>Pin Code</label>
                              <input
                                type="text"
                                name="pinCode"
                                value={editFormData.pinCode || ''}
                                onChange={handleEditChange}
                                placeholder="Enter pin code"
                              />
                              {loadingAddress && (
                                <small style={{ color: '#64748b', display: 'block', marginTop: '6px' }}>
                                  Updating city, district and state from PIN code...
                                </small>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="form-buttons">
                          <button
                            className="btn-cancel"
                            onClick={() => {
                              setEditFormData({ ...member })
                              goTab('view')
                            }}
                          >
                            Cancel
                          </button>
                          <button className="btn-save" onClick={handleSaveProfile}>
                            💾 Save Changes
                          </button>
                        </div>
                      </div>
                    )}

                    {activeTab === 'docs' && (
                      <div style={{ padding: '20px' }}>
                        <h4 style={{ marginBottom: '20px' }}>📄 Download Documents</h4>
                        <p
                          style={{
                            marginTop: '10px',
                            marginBottom: '20px',
                            fontSize: '0.95rem',
                            color: '#475569',
                          }}
                        >
                          <strong>Note:</strong> Downloads Our Documents and follow the user manual for
                          registration and creating users.
                        </p>

                        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                          <button
                            className="btn-save"
                            onClick={() => window.open('API/uploads/docs/All_Documents.pdf', '_blank')}
                          >
                            📄 Our Documents
                          </button>

                          <button
                            className="btn-save"
                            onClick={() => window.open('API/uploads/docs/UserManual.pdf', '_blank')}
                          >
                            📘 User Manual
                          </button>
                        </div>
                      </div>
                    )}
                    {activeTab === 'card' && <MemberCard member={member} userInfo={userInfo} />}
                  </CCardBody>
                </CCard>
              </CCol>
            </CRow>

            <UserCounts memberId={member.member_id} userRole={userInfo.userRole} />
          </CContainer>
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

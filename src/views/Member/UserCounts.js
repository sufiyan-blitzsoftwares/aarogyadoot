import React, { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import {
  CCard,
  CCardBody,
  CCardHeader,
  CTable,
  CTableBody,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableDataCell,
  CSpinner,
  CAlert,
  CFormInput,
  CInputGroup,
  CInputGroupText,
  CBadge,
  CButton,
  CContainer,
  CRow,
  CCol,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
} from '@coreui/react'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import UserFields from '../../layout/UserFields'

// Teal themed responsive styles
const responsiveStyles = `
  .user-counts-wrapper {
    background: linear-gradient(135deg, #0db9b9 0%, #026f8e 100%);
    border-radius: 16px;
    padding: 0;
    margin-bottom: 20px;
    box-shadow: 0 10px 40px rgba(13, 180, 185, 0.2);
    overflow: hidden;
  }

  .user-counts-header-section {
    background: linear-gradient(135deg, #0db9b9 0%, #026f8e 100%);
    color: white;
    padding: 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 20px;
  }

  .user-counts-title {
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    margin: 0;
    flex: 1;
    min-width: 200px;
  }

  .user-counts-top-controls {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    align-items: center;
  }

  .user-counts-top-controls button {
    padding: 10px 24px;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .btn-create {
    background: white;
    color: #0db9b9;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .btn-create:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  }

  .user-counts-body {
    background: white;
    padding: 24px;
  }

  .user-counts-search-section {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
    align-items: center;
    flex-wrap: wrap;
  }

  .user-counts-search-input {
    flex: 1;
    min-width: 250px;
    padding: 12px 16px;
    border: 1px solid #e0e7ff;
    border-radius: 8px;
    font-size: 0.95rem;
    transition: all 0.3s ease;
  }

  .user-counts-search-input:focus {
    outline: none;
    border-color: #0db9b9;
    box-shadow: 0 0 0 3px rgba(13, 180, 185, 0.1);
  }

  .user-counts-table-wrapper {
    overflow-x: auto;
    border-radius: 12px;
    border: 1px solid #e0e7ff;
  }

  .user-counts-table {
    width: 100%;
    border-collapse: collapse;
    background: white;
  }

  .user-counts-table thead {
    background: linear-gradient(135deg, #0db9b9 0%, #026f8e 100%);
  }

  .user-counts-table thead th {
    color: white;
    font-weight: 700;
    padding: 16px 12px;
    font-size: 0.9rem;
    text-align: left;
    border: none;
    letter-spacing: 0.3px;
  }

  .user-counts-table tbody tr {
    border-bottom: 1px solid #e0e7ff;
    transition: all 0.3s ease;
  }

  .user-counts-table tbody tr:hover {
    background-color: #f0fffe;
  }

  .user-counts-table td {
    padding: 14px 12px;
    font-size: 0.9rem;
    vertical-align: middle;
    color: #334155;
  }

  .user-counts-actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .user-counts-actions button {
    padding: 8px 12px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.85rem;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .btn-edit {
    background: #f59e0b;
    color: white;
  }

  .btn-edit:hover {
    background: #d97706;
    transform: translateY(-2px);
  }

  .btn-delete {
    background: #dc2626;
    color: white;
  }

  .btn-delete:hover {
    background: #991b1b;
    transform: translateY(-2px);
  }

  .user-status-badge {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 20px;
    font-weight: 600;
    font-size: 0.8rem;
  }

  .status-active {
    background: #d1fae5;
    color: #065f46;
  }

  .status-inactive {
    background: #fee2e2;
    color: #991b1b;
  }

  .user-counts-empty {
    text-align: center;
    padding: 60px 20px;
    color: #94a3b8;
  }

  .user-counts-empty-icon {
    font-size: 3rem;
    margin-bottom: 12px;
  }

  .user-counts-empty-text {
    font-size: 1.1rem;
    font-weight: 500;
  }

  .user-counts-spinner {
    text-align: center;
    padding: 60px 20px;
    color: #0db9b9;
  }

  .user-counts-spinner svg {
    width: 48px;
    height: 48px;
    margin-bottom: 16px;
  }

  @media (max-width: 1024px) {
    .user-counts-header-section {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }

    .user-counts-title {
      width: 100%;
    }

    .user-counts-search-section {
      flex-direction: column;
    }

    .user-counts-search-input {
      width: 100%;
    }
  }

  @media (max-width: 768px) {
    .user-counts-header-section {
      padding: 20px;
    }

    .user-counts-title {
      font-size: 1.2rem;
    }

    .user-counts-body {
      padding: 16px;
    }

    .user-counts-table th,
    .user-counts-table td {
      padding: 12px 8px;
      font-size: 0.85rem;
    }

    .user-counts-top-controls button {
      padding: 8px 16px;
      font-size: 0.85rem;
    }

    .user-counts-actions button {
      padding: 6px 10px;
      font-size: 0.75rem;
    }
  }

  @media (max-width: 576px) {
    .user-counts-wrapper {
      border-radius: 12px;
    }

    .user-counts-header-section {
      padding: 16px;
    }

    .user-counts-title {
      font-size: 1.1rem;
    }

    .user-counts-body {
      padding: 12px;
    }

    .user-counts-table th,
    .user-counts-table td {
      padding: 10px 6px;
      font-size: 0.75rem;
    }

    .user-counts-actions {
      flex-direction: column;
      gap: 4px;
    }

    .user-counts-actions button {
      width: 100%;
      justify-content: center;
    }
  }
`

if (typeof document !== 'undefined') {
  const s = document.createElement('style')
  s.textContent = responsiveStyles
  document.head.appendChild(s)
}

const UserCounts = () => {
  const { memberId: routeMemberId } = useParams()
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')

  // Get the member's identifier (ADOOT003634 format)
  const memberIdentifier =
    userInfo.extraDetails?.aarogyadootIdNumber || userInfo.extraDetails?.member_id || routeMemberId

  // For member role: use numeric member_id for API (my created users list). For admin: use route or null.
  const loggedInUserId =
    userInfo.extraDetails?.user_id || userInfo.extraDetails?.id || userInfo.login_id
  const loggedInMemberId = userInfo.extraDetails?.member_id ?? loggedInUserId

  const userRole = userInfo?.userRole

  // Safety check - if not logged in, show message
  if (!userRole || !userInfo.login_id) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'red' }}>
        <h3>Please login first</h3>
        <p>User info not found. Redirecting...</p>
      </div>
    )
  }
  const [filter, setFilter] = useState('all')
  const [matchedData, setMatchedData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [showAll, setShowAll] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [formMode, setFormMode] = useState('add')
  const [currentUser, setCurrentUser] = useState(null)

  const [deleteConfirmModalVisible, setDeleteConfirmModalVisible] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)

  const [message, setMessage] = useState('')

  const fetchData = async (searchString = '', selectedFilter = 'all') => {
    setLoading(true)
    setError(null)

    try {
      // Determine the member identifier to filter by
      let memberId = null

      if (userRole === 'admin') {
        memberId = all ? null : routeMemberId
        console.log('Admin mode - memberId:', memberId)
      } else if (userRole === 'member' && loggedInMemberId) {
        memberId = loggedInMemberId
        console.log('Member mode - member_id:', memberId)
        console.log('🔍 Searching for users created by this member (member_id =', memberId, ')')
      }

      console.log('Fetching users with memberId:', memberId, 'search:', searchString)

      const res = await axios.post(`${import.meta.env.VITE_API_URL}get-user-member-counts.php`, {
        userRole,
        search: searchString,
        member_id: memberId,
        filter: selectedFilter,
      })

      console.log('✅ API Response:', res.data)

      if (res.data.status === 'success') {
        let data = res.data.data || []
        console.log(`Found ${data.length} users`)
        setMatchedData(data)
      } else {
        console.log('❌ API Error:', res.data.message)
        setError(res.data.message || 'No records found')
      }
    } catch (err) {
      console.error('❌ Error fetching user-member data:', err)
      setError('Error fetching data')
    } finally {
      setLoading(false)
    }
  }

  // ✏️ EDIT USER
  const handleEditUser = (user) => {
    setFormMode('edit')
    setCurrentUser(user)
    setShowCreateModal(true)
  }

  useEffect(() => {
    console.log('UserCounts mounted')
    console.log('userRole:', userRole)
    console.log('memberIdentifier:', memberIdentifier)
    console.log('userInfo:', userInfo)
    fetchData()
  }, [routeMemberId])

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(matchedData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'User Data')
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' })
    const dataBlob = new Blob([excelBuffer], { type: 'application/octet-stream' })
    saveAs(dataBlob, 'user_data.xlsx')
  }

  const exportToPDF = () => {
    const doc = new jsPDF()
    const headers = [['Mobile', 'Email', 'User Name', 'City', 'State', 'Address', 'Status']]
    const rows = matchedData.map((item) => [
      item.mobileNumber || item.usermbno || '-',
      item.email || '-',
      item.userName || item.firstName || '-',
      item.city || '-',
      item.state || '-',
      item.address || item.addressLine1 || '-',
      item.status || 'N/A',
    ])
    autoTable(doc, { head: headers, body: rows })
    doc.save('user_data.pdf')
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString.replace(' ', 'T'))

    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date)
  }

  const emptyInitialData = useMemo(() => ({}), [])

  return (
    <div className="user-counts-wrapper">
      <div className="user-counts-header-section">
        <h5 className="user-counts-title">👥 My Created Users</h5>
        <div className="user-counts-top-controls">
          <button className="btn-create" onClick={() => setShowCreateModal(true)}>
            + Create New User
          </button>
          {userRole === 'user' && (
            <>
              <button
                className="btn-create"
                onClick={exportToExcel}
                style={{ background: '#f59e0b', color: 'white' }}
              >
                📊 Export Excel
              </button>
              <button
                className="btn-create"
                onClick={exportToPDF}
                style={{ background: '#dc2626', color: 'white' }}
              >
                📄 Export PDF
              </button>
            </>
          )}
        </div>
      </div>

      <div className="user-counts-body">
        <div className="user-counts-search-section">
          <input
            type="text"
            className="user-counts-search-input"
            placeholder="Search by name, mobile, email, location..."
            value={search}
            onChange={(e) => {
              const value = e.target.value
              setSearch(value)
              fetchData(value, filter)
            }}
          />
        </div>
        {message && <CAlert color="success">{message}</CAlert>}

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end', // 👈 RIGHT SIDE
            gap: '10px',
            marginBottom: '15px',
          }}
        >
          <button
            onClick={() => {
              setFilter('all')
              fetchData(search, 'all')
            }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              background:
                filter === 'all'
                  ? 'linear-gradient(135deg, rgba(13,180,185,1), rgba(2,107,142,1))'
                  : '#e2e8f0',
              color: filter === 'all' ? 'white' : '#475569',
            }}
          >
            All
          </button>

          <button
            onClick={() => {
              setFilter('today')
              fetchData(search, 'today')
            }}
            style={{
              padding: '8px 16px',
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: '600',
              background:
                filter === 'today'
                  ? 'linear-gradient(135deg, rgba(13,180,185,1), rgba(2,107,142,1))'
                  : '#e2e8f0',
              color: filter === 'today' ? 'white' : '#475569',
            }}
          >
            Today
          </button>
        </div>

        {loading ? (
          <div className="user-counts-spinner">
            <CSpinner color="info" />
            <p style={{ marginTop: '12px', color: '#0db9b9', fontWeight: '600' }}>
              Loading users...
            </p>
          </div>
        ) : error ? (
          <CAlert color="danger" className="mb-0">
            {error}
          </CAlert>
        ) : matchedData && matchedData.length > 0 ? (
          <div className="user-counts-table-wrapper">
            <table className="user-counts-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>User Name</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Created At</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {matchedData.map((item, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{item.mobileNumber || '-'}</td>
                    <td>{item.email || '-'}</td>
                    <td>{(item.firstName || '') + ' ' + (item.lastName || '')} </td>
                    <td>{item.city || '-'}</td>
                    <td>{item.state || '-'}</td>
                    <td>{item.addressLine1 || '-'}</td>
                    <td>
                      <span
                        className={`user-status-badge ${item.status === 'active' ? 'status-active' : 'status-inactive'}`}
                      >
                        {item.status
                          ? item.status.charAt(0).toUpperCase() + item.status.slice(1)
                          : 'N/A'}
                      </span>
                    </td>
                    <td>{item.created_at ? formatDate(item.created_at) : '-'}</td>
                    <td>
                      <div className="user-counts-actions">
                        <button
                          className="btn-edit"
                          type="button"
                          title="Edit"
                          aria-label="Edit"
                          onClick={() => handleEditUser(item)}
                          >
                          ✏️ Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="user-counts-empty">
            <div className="user-counts-empty-icon">📭</div>
            <p className="user-counts-empty-text">No users created yet</p>
            <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>
              Create your first user by clicking the button above
            </p>
          </div>
        )}
      </div>

      <CModal
        size="lg"
        visible={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        backdrop="static"
      >
        <CModalHeader closeButton>
          <CModalTitle>Create New User</CModalTitle>
        </CModalHeader>
        <CModalBody style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          <UserFields
            initialData={currentUser || emptyInitialData}
            onSave={() => {
              setShowCreateModal(false)
              setCurrentUser(null)
              setSearch('')
              fetchData()
            }}
          />
        </CModalBody>
      </CModal>

    </div>
  )
}

export default UserCounts

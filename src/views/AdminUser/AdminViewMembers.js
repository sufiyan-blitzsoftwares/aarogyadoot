import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
  CButton, CFormInput, CModal, CModalHeader, CModalTitle,
  CModalBody, CSpinner, CAlert
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilSearch, cilPencil, cilTrash } from '@coreui/icons'
import { useNavigate } from 'react-router-dom'   // 👈 add this

const AdminViewMembers = () => {
  const [members, setMembers] = useState([])
  const [searchString, setSearchString] = useState("")
  const [modalVisible, setModalVisible] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [formData, setFormData] = useState({
    firstName: "", middleName: "", lastName: "", mobileNumber: "", email: "", aarogyadootIdNumber: "",
    addressLine1: "", addressLine2: "", taluka: "", district: "", pinCode: "", city: "", state: "",
    userRole: "member", login_id: "", designation: "", status: "inactive", password: "", confirmPassword: ""
  })
  const [isLoading, setIsLoading] = useState(false)
  const [alertMsg, setAlertMsg] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)

  const navigate = useNavigate()   // 👈 hook

  const designationOptions = {
    cmd: "Chief Managing Director",
    md: "Managing Director",
    am: "Area Manager",
    dc: "District Coordinator",
    tl: "Taluka Leader",
    tc: "Taluka Coordinator",
    Aarogyadoot:"Aarogyadoot"
  }
  const statusOptions = ['active', 'inactive']

  const loadMembers = async (page = 1) => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}get-members.php`, {
        params: { searchString, page, limit: 10, table: 'member_master' }
      })
      let data = response.data
      if (typeof data === 'string') {
        data = JSON.parse(data.replace(/^\/\/\s*/, ''))
      }
      if (Array.isArray(data.members)) {
        setMembers(data.members)
        setCurrentPage(data.current_page || page)
        setTotalPages(data.total_pages || 0)
        setTotalCount(data.total_count || 0)
      }
    } catch (error) {
      console.error("Error fetching members:", error)
    }
  }

  useEffect(() => { loadMembers(1) }, [])

  const openModal = (member = null) => {
    if (member) {
      setEditMode(true)
      setSelectedId(member.member_id)
      const paddedId = member.login_id ? `ADOOT${member.login_id.toString().padStart(6, '0')}` : ''
      setFormData({ ...member, password: '', confirmPassword: '', aarogyadootIdNumber: paddedId })
    } else {
      setEditMode(false)
      setSelectedId(null)
      setFormData({
        firstName: "", middleName: "", lastName: "", mobileNumber: "", email: "", aarogyadootIdNumber: "",
        addressLine1: "", addressLine2: "", taluka: "", district: "", pinCode: "", city: "", state: "",
        userRole: "member", login_id: "", designation: "", status: "inactive", password: "", confirmPassword: ""
      })
    }
    setModalVisible(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const action = editMode ? 'update' : 'add'
    const payload = { ...formData, action }
    if (editMode) payload.member_id = selectedId

    try {
      setIsLoading(true)
      const res = await axios.post(`${import.meta.env.VITE_API_URL}adminmemberdetails.php`, payload)
      setIsLoading(false)
      if (res.data.status === 'success') {
        setModalVisible(false)
        loadMembers(currentPage)
        setAlertMsg({ type: 'success', message: res.data.message })
      } else {
        setAlertMsg({ type: 'danger', message: res.data.message })
      }
    } catch {
      setIsLoading(false)
      setAlertMsg({ type: 'danger', message: "Server error" })
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this member?")) return
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}adminmemberdetails.php`, {
        action: 'delete', member_id: id
      })
      if (res.data.status === 'success') {
        loadMembers(currentPage)
        setAlertMsg({ type: 'success', message: res.data.message })
      } else {
        setAlertMsg({ type: 'danger', message: res.data.message })
      }
    } catch {
      setAlertMsg({ type: 'danger', message: "Server error" })
    }
  }

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      loadMembers(currentPage + 1)
    }
  }

  const handlePrevPage = () => {
    if (currentPage > 1) {
      loadMembers(currentPage - 1)
    }
  }

  const handleSearch = () => {
    loadMembers(1)
  }

  return (
    <>
      <style>{`
        .modern-members-container {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 24px;
          max-width: 1240px !important;
          margin-left: auto !important;
          margin-right: auto !important;
          padding-left: 0.5rem !important;
          padding-right: 0.5rem !important;
        }

        .modern-page-header {
          background: white;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        /* header row to align title + back button */
        .modern-page-header-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
        }

        .modern-page-header h1 {
          font-size: 28px;
          font-weight: 700;
          color: #1a202c;
          margin: 0 0 8px 0;
        }

        .modern-page-header p {
          color: #718096;
          margin: 0;
          font-size: 14px;
        }

        .modern-back-btn {
          background: #f9fafb;
          border-radius: 999px;
          border: 1px solid #e2e8f0;
          padding: 8px 18px;
          font-size: 13px;
          font-weight: 600;
          color: #4a5568;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .modern-back-btn:hover {
          background: #edf2f7;
          transform: translateY(-1px);
        }

        .modern-alert {
          border-radius: 12px;
          padding: 16px 20px;
          margin-bottom: 20px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          font-weight: 600;
          animation: slideIn 0.3s ease-out;
          border: none;
        }

        .modern-alert.success {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
        }

        .modern-alert.danger {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
        }

        @keyframes slideIn {
          from {
            transform: translateY(-20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .modern-action-bar {
          background: white;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .modern-create-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 12px 24px;
          font-weight: 600;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.3);
        }

        .modern-create-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(102, 126, 234, 0.4);
          color: white;
        }

        .modern-search-group {
          display: flex;
          gap: 8px;
          flex: 1;
          max-width: 500px;
        }

        .modern-search-input {
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 16px;
          font-size: 14px;
          transition: all 0.3s ease;
          flex: 1;
        }

        .modern-search-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          outline: none;
        }

        .modern-search-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 10px 20px;
          font-weight: 600;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          white-space: nowrap;
        }

        .modern-search-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);
          color: white;
        }

        .modern-table-container {
          background: white;
          border-radius: 16px;
          padding: 0;
          margin-bottom: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
          overflow: hidden;
        }

        .modern-table {
          width: 100%;
          margin: 0;
        }

        .modern-table thead th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-weight: 600;
          font-size: 13px;
          padding: 16px 12px;
          border: none;
          text-align: left;
          white-space: nowrap;
        }

        .modern-table tbody tr {
          border-bottom: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .modern-table tbody tr:hover {
          background: rgba(102, 126, 234, 0.05);
        }

        .modern-table tbody td {
          padding: 14px 12px;
          vertical-align: middle;
          font-size: 13px;
          color: #4a5568;
        }

        .member-id-link {
          color: #667eea;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s ease;
        }

        .member-id-link:hover {
          color: #764ba2;
          text-decoration: underline;
        }

        .designation-badge {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
          color: #667eea;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          display: inline-block;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          display: inline-block;
        }

        .status-badge.active {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.15) 100%);
          color: #059669;
        }

        .status-badge.inactive {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%);
          color: #dc2626;
        }

        .modern-edit-btn {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 12px;
          transition: all 0.3s ease;
          margin-right: 8px;
        }

        .modern-edit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(245, 158, 11, 0.4);
          color: white;
        }

        .modern-delete-btn {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 12px;
          transition: all 0.3s ease;
        }

        .modern-delete-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(239, 68, 68, 0.4);
          color: white;
        }

        .modern-no-data {
          background: linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(245, 158, 11, 0.1) 100%);
          border: 2px solid rgba(251, 191, 36, 0.3);
          border-radius: 12px;
          padding: 32px;
          text-align: center;
          color: #d97706;
          font-weight: 600;
          font-size: 14px;
        }

        .modern-modal-header {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 12px 12px 0 0;
          padding: 20px 24px;
        }

        .modern-modal-title {
          font-size: 20px;
          font-weight: 700;
          margin: 0;
          color: white;
        }

        .modern-form-label {
          font-size: 13px;
          font-weight: 600;
          color: #4a5568;
          margin-bottom: 6px;
          display: block;
        }

        .modern-form-input {
          border: 2px solid #e2e8f0;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 14px;
          transition: all 0.3s ease;
          width: 100%;
        }

        .modern-form-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          outline: none;
        }

        .modern-submit-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 12px 32px;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.3s ease;
          margin-top: 16px;
        }

        .modern-submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(102, 126, 234, 0.4);
          color: white;
        }

        .modern-submit-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        @media (max-width: 768px) {
          .modern-members-container {
            padding: 16px;
          }

          .modern-action-bar {
            flex-direction: column;
            align-items: stretch;
          }

          .modern-search-group {
            max-width: 100%;
          }

          .modern-table-container {
            overflow-x: auto;
          }
        }
      `}</style>

      <div className="modern-members-container">
        {/* Page Header with back button */}
        <div className="modern-page-header">
          <div className="modern-page-header-row">
            <div>
              <h1>Manage Members</h1>
              <p>View and manage all Aarogyadoot members and their hierarchical positions</p>
            </div>
            <button
              type="button"
              className="modern-back-btn"
              onClick={() => navigate(-1)}
            >
              ⟵ Back
            </button>
          </div>
        </div>

        {/* Alert Messages */}
        {alertMsg && (
          <div className={`modern-alert ${alertMsg.type}`}>
            {alertMsg.message}
            <button 
              onClick={() => setAlertMsg(null)}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                float: 'right',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor: 'pointer'
              }}
            >
              ×
            </button>
          </div>
        )}

        {/* Action Bar */}
        <div className="modern-action-bar">
          <button className="modern-create-btn" onClick={() => openModal()}>
            <CIcon icon={cilPlus} /> Create New Member
          </button>
          <div className="modern-search-group">
            <input
              className="modern-search-input"
              placeholder="Search by name, mobile, email, location..."
              value={searchString}
              onChange={(e) => setSearchString(e.target.value)}
            />
            <button onClick={handleSearch} className="modern-search-btn">
              <CIcon icon={cilSearch} /> Search
            </button>
          </div>
        </div>

        {/* Members Table */}
        <div className="modern-table-container">
          <div className="table-responsive">
            <table className="modern-table">
              <thead>
                <tr>
                  <th>Sr No</th>
                  <th>Aarogyadoot ID</th>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Mobile</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Taluka</th>
                  <th>District</th>
                  <th>Pincode</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.length > 0 ? members.map((m, index) => (
                  <tr key={m.member_id}>
                    <td>{((currentPage - 1) * 10) + index + 1}</td>
                    <td>
                      <a
                        href={`/member-users-count/${m.member_id}`}
                        className="member-id-link"
                      >
                        {m.aarogyadootIdNumber}
                      </a>
                    </td>
                    <td>{m.firstName}</td>
                    <td>{m.lastName}</td>
                    <td>{m.mobileNumber}</td>
                    <td>{m.email}</td>
                    <td>{m.addressLine1} {m.addressLine2}</td>
                    <td>{m.taluka}</td>
                    <td>{m.district}</td>
                    <td>{m.pinCode}</td>
                    <td>{m.city}</td>
                    <td>{m.state}</td>
                    <td>
                      <span className="designation-badge">
                        {designationOptions[m.designation] || m.designation}
                      </span>
                    </td>
                    <td>
                      <span className={`status-badge ${m.status}`}>
                        {m.status}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button className="modern-edit-btn" onClick={() => openModal(m)}>
                        <CIcon icon={cilPencil} />
                      </button>
                      <button className="modern-delete-btn" onClick={() => handleDelete(m.member_id)}>
                        <CIcon icon={cilTrash} />
                      </button>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="15">
                      <div className="modern-no-data">
                        No members found. Try adjusting your search criteria or create a new member.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 0 && (
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: '24px',
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              flexWrap: 'wrap',
              gap: '16px'
            }}>
              <div style={{
                fontSize: '14px',
                color: '#718096',
                fontWeight: '600'
              }}>
                Page {currentPage} of {totalPages} | Total Members: {totalCount}
              </div>
              <div style={{
                display: 'flex',
                gap: '12px'
              }}>
                <button
                  onClick={handlePrevPage}
                  disabled={currentPage === 1}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: currentPage === 1 ? '#e2e8f0' : '#667eea',
                    color: currentPage === 1 ? '#cbd5e0' : 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '14px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  ← Previous
                </button>
                <button
                  onClick={handleNextPage}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: currentPage === totalPages ? '#e2e8f0' : '#667eea',
                    color: currentPage === totalPages ? '#cbd5e0' : 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    fontWeight: '600',
                    fontSize: '14px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal */}
        <CModal visible={modalVisible} onClose={() => setModalVisible(false)} size="xl">
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              {editMode ? "Edit" : "Add"} Member
            </CModalTitle>
          </CModalHeader>
          <CModalBody style={{ padding: '24px' }}>
            <form onSubmit={handleSubmit}>
              <div className="row">
                {[
                  ['firstName', 'First Name', true],
                  ['middleName', 'Middle Name', false],
                  ['lastName', 'Last Name', false],
                  ['mobileNumber', 'Mobile Number', true],
                  ['email', 'Email', true],
                  ['addressLine1', 'Address Line 1', false],
                  ['addressLine2', 'Address Line 2', false],
                  ['taluka', 'Taluka', false],
                  ['district', 'District', false],
                  ['pinCode', 'PIN Code', false],
                  ['city', 'City', false],
                  ['state', 'State', false]
                ].map(([name, label, required]) => (
                  <div className="col-md-6 mb-3" key={name}>
                    <label className="modern-form-label">{label}</label>
                    <input
                      className="modern-form-input"
                      name={name}
                      value={formData[name] || ''}
                      onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                      required={required}
                    />
                  </div>
                ))}

                <div className="col-md-6 mb-3">
                  <label className="modern-form-label">Aarogyadoot ID</label>
                  <input
                    className="modern-form-input"
                    name="aarogyadootIdNumber"
                    value={editMode && formData.login_id ? `ADOOT${formData.login_id.toString().padStart(6, '0')}` : 'Auto-generated'}
                    disabled
                    style={{ background: '#f7fafc', color: '#718096' }}
                  />
                </div>

                <div className="col-md-6 mb-3">
                  <label className="modern-form-label">Designation</label>
                  <select
                    className="modern-form-input"
                    name="designation"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    required
                  >
                    <option value="">Select Designation</option>
                    {Object.entries(designationOptions).map(([key, label]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                </div>

                <div className="col-md-6 mb-3">
                  <label className="modern-form-label">Status</label>
                  <select
                    className="modern-form-input"
                    name="status"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    required
                  >
                    {statusOptions.map(s => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>

                {['password', 'confirmPassword'].map((field) => (
                  <div className="col-md-6 mb-3" key={field}>
                    <label className="modern-form-label">
                      {field === 'password' ? 'Password' : 'Confirm Password'}
                    </label>
                    <input
                      className="modern-form-input"
                      type="password"
                      name={field}
                      value={formData[field]}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                      required={!editMode || formData.password !== ''}
                    />
                  </div>
                ))}
              </div>
              <button type="submit" className="modern-submit-btn" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <CSpinner size="sm" style={{ marginRight: '8px' }} />
                    Processing...
                  </>
                ) : (
                  editMode ? 'Update Member' : 'Save Member'
                )}
              </button>
            </form>
          </CModalBody>
        </CModal>
      </div>
    </>
  )
}

export default AdminViewMembers

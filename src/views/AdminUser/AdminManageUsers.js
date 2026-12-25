// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import {

//     CButton,
//     CModal,
//     CModalHeader,
//     CModalTitle,
//     CModalBody,
//     CAlert,
//     CSpinner,
//     CTable,
//     CTableHead,
//     CTableRow,
//     CTableHeaderCell,
//     CTableBody,
//     CTableDataCell,
//     CFormInput,
// } from '@coreui/react';
// import UserFields from '../../layout/UserFields';
// import CIcon from '@coreui/icons-react';
// import { cilCalendar, cilEnvelopeOpen, cilList, cilLocationPin, cilMobile, cilPeople, cilPlus, cilSearch, cilWarning } from '@coreui/icons';

// const AdminManageUsers = () => {
//     const [isLoading, setIsLoading] = useState(true);
//     const [users, setUsers] = useState([]);
//     const [currentPage, setCurrentPage] = useState(1);
//     const [totalCount, setTotalCount] = useState(0)
//     const [totalPages, setTotalPages] = useState(1);
//     const [modalVisible, setModalVisible] = useState(false);
//     const [formMode, setFormMode] = useState("add");
//     const [currentUser, setCurrentUser] = useState(null);
//     const [showMessage, setShowMessage] = useState("");
//     const [searchString, setSearchString] = useState("");

//     const [appointmentListModalVisible, setAppointmentListModalVisible] = useState(false);
//     const [appointments, setAppointments] = useState([]);
//     const [showPassword, setShowPassword] = useState([]);

//     const togglePasswordVisibility = (user_id) => {
//         let values = { ...showPassword };
//         const id = user_id;
//         if (values[id]) {
//             values[id] = false;
//         }
//         else {
//             values[id] = true;
//         }
//         setShowPassword({ ...values });
//     };

//     useEffect(() => {
//         loadUsers(currentPage);
//     }, [currentPage]);

//     const loadUsers = async (page) => {
//         try {
//             const response = await axios.get(`${import.meta.env.VITE_API_URL}get-users.php`, {
//                 params: { page, userRole: "user", searchString: searchString }
//             });
//             setIsLoading(false);
//             setUsers(response.data.users);
//             setTotalCount(response.data.total_count)
//             setTotalPages(response.data.total_pages);
//         } catch (error) {
//             console.error('Error loading users:', error);
//         }
//     };

//     const handleAddUser = () => {
//         setFormMode("add");
//         setCurrentUser(null);
//         setModalVisible(true);
//     };

//     const handleEditUser = (user) => {
//         setFormMode("edit");
//         setCurrentUser(user);
//         setModalVisible(true);
//     };

//     const handlePageChange = (page) => {
//         window.scroll(0, 0);
//         setCurrentPage(page);
//     };

//     const handleSaveUser = (savedUser) => {
//         if (formMode === "add") {
//             loadUsers(currentPage);
//             setShowMessage("Added successfully!");
//         } else {
//             loadUsers(currentPage);
//             setShowMessage("Updated successfully!");
//         }
//         setModalVisible(false);
//         setTimeout(() => {
//             setShowMessage("");
//         }, 1000);
//     };

//     if (isLoading) {
//         return (
//             <div className="d-flex justify-content-center mb-4">
//                 <CSpinner />
//             </div>
//         )
//     }

//     const handleOpenAppointmentListModal = async (user) => {
//         setCurrentUser(user);
//         try {
//             const response = await axios.post(`${import.meta.env.VITE_API_URL}get-appointments.php`, {
//                 user_id: user.user_id,
//             });
//             setAppointments(response.data.appointments || []);
//             setAppointmentListModalVisible(true);
//         } catch (error) {
//             console.error('Error loading appointments:', error);
//         }
//     };

//     return (
//         <>
//             {showMessage && (
//                 <CAlert color="success">{showMessage}</CAlert>
//             )}
//             <div className='row'>
//                 <div className="col-lg-6 col-12 mb-3">
//                     <CButton color="primary" className='btn-sm' onClick={handleAddUser}> <CIcon icon={cilPlus} /> Create New User</CButton>
//                 </div>
//             </div>

//             <div className='col-md-12 card'>
//                 <div className='row card-body '>
//                     <div className='col-md-9'>
//                         <h6>Search</h6>
//                         <div className='input-group mb-3'>
//                             <CFormInput
//                                 value={searchString}
//                                 onChange={(e) => setSearchString(e.target.value)}
//                                 type="text"
//                                 placeholder="Search by Name, Mobile Number, Email Address, Taluka, District, City..."
//                             />
//                             <button onClick={() => loadUsers(1)} className='btn btn-secondary'><CIcon icon={cilSearch} /> Search</button>
//                         </div>
//                     </div>
//                     <div className='col-md-3 d-grid '>
//                         <div className='btn btn-light mb-2' style={{ textAlign: "left" }}>Total Records <span className='badge pull-right bg-primary'>{totalCount}</span></div>
//                         <div className='btn btn-light mb-2' style={{ textAlign: "left" }}>Total Pages <span className='badge pull-right bg-primary'>{totalPages}</span></div>
//                     </div>
//                 </div>
//             </div>
//             <div className='row mb-3'>
//                 <div className="table-responsive-lg">
//                     {users.length > 0 ? (
//                         <table className="table align-middle responsiveTable table-hover mb-0 border">
//                             <thead className="text-nowrap">
//                                 <tr>
//                                     <th className='bg-body-tertiary text-center'><CIcon icon={cilPeople} /></th>
//                                     <th className='bg-body-tertiary'>Name</th>
//                                     <th className='bg-body-tertiary'>Aarogyadoot Number</th>
//                                     <th className='bg-body-tertiary'><CIcon icon={cilLocationPin} /> Address</th>
//                                     <th className='bg-body-tertiary'><CIcon icon={cilCalendar} /> Since</th>
//                                     <th className='bg-body-tertiary text-center'><CIcon icon={cilCalendar} /> Appointments</th>
//                                     <th className='bg-body-tertiary text-center'>Actions</th>
//                                 </tr>
//                             </thead>
//                             <tbody>
//                                 {users.map((user, index) => (
//                                     <tr key={index}>
//                                         <td data-label="#"><div className='avatar avatar-md'>{index + 1}</div></td>
//                                         <td data-label="Name">
//                                             <div>{user.firstName} {user.lastName}</div>
//                                             <div className="small text-body-secondary text-nowrap">
//                                                 <span><CIcon icon={cilMobile} />{user.mobileNumber} | <CIcon icon={cilEnvelopeOpen} />{user.email}</span>
//                                             </div>
//                                             {user.subscriptionType == "Silver" && (
//                                                 <span className='badge bg-dark btn-sm'>Silver</span>
//                                             )}
//                                             {user.subscriptionType == "Golden" && (
//                                                 <span className='badge bg-warning btn-sm'>Golden</span>
//                                             )}
//                                         </td>
//                                         <td className='text-center' data-label="Aarogyadoot Number">{user.aarogyadootCardNumber}</td>
//                                         <td data-label="Address" className='small addressText'>
//                                             {user.addressLine1}, <br />{user.addressLine2},
//                                             <br />
//                                             {user.taluka}, {user.district}, {user.city},
//                                             <br />
//                                             {user.state}, {user.pinCode}
//                                         </td>
//                                         <td data-label="Since">{new Date(user.added_at).toLocaleDateString()}</td>
//                                         <td data-label="Appointments" className='text-center'>
//                                             <CButton
//                                                 color="info"
//                                                 className="btn-sm mt-2"
//                                                 onClick={() => handleOpenAppointmentListModal(user)}
//                                             >
//                                                 <CIcon icon={cilList} />
//                                                 View <strong>{user.appointmentCount}</strong>
//                                             </CButton>
//                                         </td>
//                                         <td data-label="Actions" className='text-center'>
//                                             <CButton color="warning" className='btn-sm' onClick={() => handleEditUser(user)}>
//                                                 Edit
//                                             </CButton>
//                                             <div className='input-group'>
//                                                 <CButton
//                                                     color="light"
//                                                     className="btn-sm"
//                                                     onClick={() => togglePasswordVisibility(user.user_id)}
//                                                 >
//                                                     {showPassword[user.user_id] ? `Hide Password` : `Show Password`}
//                                                 </CButton>
//                                                 <input type='text' readOnly className='form-control' value={showPassword[user.user_id] ? user.password : "#####"} />
//                                             </div>
//                                         </td>
//                                     </tr>
//                                 ))}
//                             </tbody>
//                         </table>
//                     ) : (
//                         <div className="alert alert-warning show">
//                             <CIcon icon={cilWarning} /> No Data Found!
//                         </div>
//                     )}
//                 </div>
//             </div>

//             <div className="d-flex justify-content-between">
//                 <CButton color="primary" className='btn-sm' disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>Previous</CButton>
//                 <span>Page {currentPage} of {totalPages}</span>
//                 <CButton color="primary" className='btn-sm' disabled={currentPage === totalPages} onClick={() => handlePageChange(currentPage + 1)}>Next</CButton>
//             </div>
//             <CModal className="modal-lg" backdrop="static" visible={modalVisible} onClose={() => setModalVisible(false)}>
//                 <CModalHeader>
//                     <CModalTitle>{formMode === "add" ? "Add User" : "Edit User"}</CModalTitle>
//                 </CModalHeader>
//                 <CModalBody>
//                     <UserFields
//                         userRole={"user"}
//                         initialData={currentUser}
//                         onSave={handleSaveUser}
//                     />
//                 </CModalBody>
//             </CModal>

//             <CModal
//                 className="modal-lg"
//                 visible={appointmentListModalVisible}
//                 onClose={() => setAppointmentListModalVisible(false)}
//             >
//                 <CModalHeader>
//                     <CModalTitle>Appointment details for {currentUser?.firstName} {currentUser?.lastName}</CModalTitle>
//                 </CModalHeader>
//                 <CModalBody>
//                     {appointments.length > 0 ? (
//                         <CTable striped hover>
//                             <CTableHead>
//                                 <CTableRow>
//                                     <CTableHeaderCell>#</CTableHeaderCell>
//                                     <CTableHeaderCell>Type</CTableHeaderCell>
//                                     <CTableHeaderCell>Details</CTableHeaderCell>
//                                     <CTableHeaderCell>Date</CTableHeaderCell>
//                                     <CTableHeaderCell>Status</CTableHeaderCell>
//                                 </CTableRow>
//                             </CTableHead>
//                             <CTableBody>
//                                 {appointments.map((appointment, index) => (
//                                     <CTableRow key={appointment.vendor_service_appointment_id}>
//                                         <CTableDataCell>{index + 1}</CTableDataCell>
//                                         <CTableDataCell>{appointment.vendorType}</CTableDataCell>
//                                         <CTableDataCell>{appointment.details}</CTableDataCell>
//                                         <CTableDataCell>{appointment.appointment_date}</CTableDataCell>
//                                         <CTableDataCell>{appointment.status}</CTableDataCell>
//                                     </CTableRow>
//                                 ))}
//                             </CTableBody>
//                         </CTable>
//                     ) : (
//                         <CAlert color="warning">No appointments found!</CAlert>
//                     )}
//                 </CModalBody>
//             </CModal>
//         </>
//     );
// };

// export default AdminManageUsers;
import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
  CButton,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CAlert,
  CSpinner,
  CTable,
  CTableHead,
  CTableRow,
  CTableHeaderCell,
  CTableBody,
  CTableDataCell,
  CFormInput,
} from '@coreui/react'
import UserFields from '../../layout/UserFields'
import CIcon from '@coreui/icons-react'
import {
  cilCalendar,
  cilEnvelopeOpen,
  cilList,
  cilLocationPin,
  cilMobile,
  cilPeople,
  cilPlus,
  cilSearch,
  cilWarning,
  cilTrash,
} from '@coreui/icons'

const AdminManageUsers = ({ page = 'Manage Users' }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [users, setUsers] = useState([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [modalVisible, setModalVisible] = useState(false)
  const [formMode, setFormMode] = useState('add')
  const [currentUser, setCurrentUser] = useState(null)
  const [showMessage, setShowMessage] = useState('')
  const [searchString, setSearchString] = useState('')

  const [appointmentListModalVisible, setAppointmentListModalVisible] = useState(false)
  const [appointments, setAppointments] = useState([])
  const [showPassword, setShowPassword] = useState([])
  const [deleteConfirmModalVisible, setDeleteConfirmModalVisible] = useState(false)
  const [userToDelete, setUserToDelete] = useState(null)
  const [deleteTargetType, setDeleteTargetType] = useState('user')
  const [paymentScreenshotModalVisible, setPaymentScreenshotModalVisible] = useState(false)
  const [selectedPaymentScreenshot, setSelectedPaymentScreenshot] = useState(null)
  const [paymentEditModalVisible, setPaymentEditModalVisible] = useState(false)
  const [facilityPaymentForm, setFacilityPaymentForm] = useState({
    adminPaymentAmount: '',
    adminPaymentScreenshot: null,
  })
  const [facilityRecordForPayment, setFacilityRecordForPayment] = useState(null)
  const [isSavingFacilityPayment, setIsSavingFacilityPayment] = useState(false)
  const showPatientFacilityColumns = page === 'User Patients'
  const apiBaseUrl = (import.meta.env.VITE_API_URL || `${window.location.origin}/API/`).replace(
    /\/?$/,
    '/',
  )

  const normalizeUploadedFileUrl = (filePath) => {
    const cleanPath = String(filePath || '').trim()
    if (!cleanPath) return ''
    const uploadProxyBase = `${apiBaseUrl}serve-upload.php?path=`
    if (/uploads\//i.test(cleanPath)) {
      return `${uploadProxyBase}${encodeURIComponent(cleanPath)}`
    }
    if (/^https?:\/\//i.test(cleanPath)) return cleanPath
    if (cleanPath.startsWith('/')) return `${window.location.origin}${cleanPath}`
    return `${apiBaseUrl}${cleanPath.replace(/^\/+/, '')}`
  }

  const openUploadedFile = (filePath) => {
    const fileUrl = normalizeUploadedFileUrl(filePath)
    if (!fileUrl) return
    const isImageFile = /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i.test(fileUrl)

    if (!isImageFile) {
      window.open(fileUrl, '_blank', 'noopener,noreferrer')
      return
    }

    const probeImage = new Image()
    probeImage.onload = () => {
      window.open(fileUrl, '_blank', 'noopener,noreferrer')
    }
    probeImage.onerror = () => {
      alert('This file is missing or invalid on the server. Please re-upload it.')
    }
    probeImage.src = fileUrl
  }

  const togglePasswordVisibility = (user_id) => {
    const values = { ...showPassword }
    values[user_id] = !values[user_id]
    setShowPassword(values)
  }

  useEffect(() => {
    loadUsers(currentPage)
  }, [currentPage])

  const loadUsers = async (currentPageNumber) => {
    try {
      const endpoint =
        page === 'User Patients'
          ? 'get-user-patients.php'
          : 'get-users.php'

      const response = await axios.get(`${import.meta.env.VITE_API_URL}${endpoint}`, {
        params: { page: currentPageNumber, userRole: 'user', searchString: searchString },
      })
      setIsLoading(false)
      setUsers(response.data.users)
      setTotalCount(response.data.total_count)
      setTotalPages(response.data.total_pages)
    } catch (error) {
      console.error('Error loading users:', error)
      setIsLoading(false)
      setShowMessage(
        error?.response?.data?.message || 'Error loading users. Please try again.'
      )
    }
  }

  const handleAddUser = () => {
    setFormMode('add')
    setCurrentUser(null)
    setModalVisible(true)
  }

  const handleEditUser = (user) => {
    setFormMode('edit')
    setCurrentUser(user)
    setModalVisible(true)
  }

  const handlePageChange = (page) => {
    window.scroll(0, 0)
    setCurrentPage(page)
  }

  const handleSaveUser = () => {
    if (formMode === 'add') {
      loadUsers(currentPage)
      setShowMessage('Added successfully!')
    } else {
      loadUsers(currentPage)
      setShowMessage('Updated successfully!')
    }
    setModalVisible(false)
    setTimeout(() => {
      setShowMessage('')
    }, 1000)
  }

  const handleOpenAppointmentListModal = async (user) => {
    setCurrentUser(user)
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}get-appointments.php`, {
        user_id: user.user_id,
      })
      setAppointments(response.data.appointments || [])
      setAppointmentListModalVisible(true)
    } catch (error) {
      console.error('Error loading appointments:', error)
    }
  }

  const handleDeleteClick = (user, targetType = 'user') => {
    setUserToDelete(user)
    setDeleteTargetType(targetType)
    setDeleteConfirmModalVisible(true)
  }

  const handleViewPaymentScreenshot = (screenshotData) => {
    setSelectedPaymentScreenshot(normalizeUploadedFileUrl(screenshotData))
    setPaymentScreenshotModalVisible(true)
  }

  const handleOpenPaymentEditModal = (user) => {
    setFacilityRecordForPayment(user)
    setFacilityPaymentForm({
      adminPaymentAmount: user.adminPaymentAmount || '',
      adminPaymentScreenshot: null,
    })
    setPaymentEditModalVisible(true)
  }

  const handleClosePaymentEditModal = () => {
    setPaymentEditModalVisible(false)
    setFacilityRecordForPayment(null)
    setFacilityPaymentForm({
      adminPaymentAmount: '',
      adminPaymentScreenshot: null,
    })
    setIsSavingFacilityPayment(false)
  }

  const getDisplayName = (value) => {
    if (!value) return 'N/A'
    if (typeof value === 'string') {
      return value.split('/').pop() || value
    }
    return value?.name || 'N/A'
  }

  const handleSaveFacilityPayment = async () => {
    if (!facilityRecordForPayment?.user_id) {
      setShowMessage('User record not found for payment update.')
      return
    }

    const formData = new FormData()
    formData.append('user_id', facilityRecordForPayment.user_id)
    formData.append('patientName', facilityRecordForPayment.patientName || '')
    formData.append('billAmount', facilityRecordForPayment.billAmount || '')
    formData.append('relation', facilityRecordForPayment.relation || 'Self')
    formData.append('hospitalName', facilityRecordForPayment.hospitalName || '')
    formData.append('hospitalPhone', facilityRecordForPayment.hospitalPhone || '')
    formData.append('adminPaymentAmount', facilityPaymentForm.adminPaymentAmount || '')
    formData.append('skipFamilyLookup', '1')

    if (facilityPaymentForm.adminPaymentScreenshot instanceof File) {
      formData.append('adminPaymentScreenshot', facilityPaymentForm.adminPaymentScreenshot)
    }

    try {
      setIsSavingFacilityPayment(true)
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}save-patient-facilities.php`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      )

      if (response.data?.status === 'success') {
        setShowMessage('Payment details updated successfully!')
        handleClosePaymentEditModal()
        loadUsers(currentPage)
        setTimeout(() => {
          setShowMessage('')
        }, 2000)
        return
      }

      setShowMessage(response.data?.message || 'Failed to update payment details.')
    } catch (error) {
      const serverMessage =
        typeof error.response?.data === 'string'
          ? error.response.data
          : error.response?.data?.message
      setShowMessage(serverMessage || 'Failed to update payment details.')
    } finally {
      setIsSavingFacilityPayment(false)
    }
  }

  const confirmDelete = async () => {
    try {
      const endpoint =
        deleteTargetType === 'facilities'
          ? 'delete-patient-facilities.php'
          : 'delete-user.php'

      const response = await axios.post(`${import.meta.env.VITE_API_URL}${endpoint}`, {
        user_id: userToDelete.user_id,
      })

      if (response.status === 200 || response.data?.status === 'success') {
        setShowMessage(
          deleteTargetType === 'facilities'
            ? 'Patient facilities deleted successfully!'
            : 'User account deleted successfully!',
        )
        loadUsers(currentPage)
        setDeleteConfirmModalVisible(false)
        setUserToDelete(null)
        setDeleteTargetType('user')
        setTimeout(() => {
          setShowMessage('')
        }, 2000)
      } else {
        const errorMsg =
          response.data?.message ||
          (deleteTargetType === 'facilities'
            ? 'Failed to delete patient facilities!'
            : 'Failed to delete user account!')
        setShowMessage(errorMsg)
        setDeleteConfirmModalVisible(false)
      }
    } catch (error) {
      if (error.response?.status === 200 || error.response?.data?.status === 'success') {
        setShowMessage(
          deleteTargetType === 'facilities'
            ? 'Patient facilities deleted successfully!'
            : 'User account deleted successfully!',
        )
        loadUsers(currentPage)
        setDeleteConfirmModalVisible(false)
        setUserToDelete(null)
        setDeleteTargetType('user')
        setTimeout(() => {
          setShowMessage('')
        }, 2000)
      } else {
        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          (deleteTargetType === 'facilities'
            ? 'Failed to delete patient facilities!'
            : 'Failed to delete user account!')
        setShowMessage(errorMessage)
        setDeleteConfirmModalVisible(false)
      }
    }
  }
  // approve user function - same as delete but calls approve-user.php and sends user_id, then shows success message and reloads users list
  const handleApproveUser = async (user) => {
  try {
    console.log("Sending user_id:", user.user_id)

    const res = await axios.post(
      `${import.meta.env.VITE_API_URL}approve-user.php`,
      {
        user_id: user.user_id,
      }
    )

    console.log("Response:", res.data)

    if (res.data.status === "success") {
      alert("Approved successfully")

      // 🔥 IMPORTANT: reload data
      loadUsers(currentPage)
    } else {
      alert(res.data.message)
    }
  } catch (err) {
    console.error(err)
    alert("Server error")
  }
}

  if (isLoading) {
    return (
      <>
        <style>{`
          .modern-members-container {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 24px;
            max-width: 1140px !important;
            margin-left: auto !important;
            margin-right: auto !important;
            padding-left: 0.5rem !important;
            padding-right: 0.5rem !important;
            border-radius: 10px;
          }
            .modern-approve-btn {
  background: linear-gradient(135deg,#10b981 0%,#059669 100%);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.25s ease;
}

.modern-approve-btn:hover {
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 6px 14px rgba(16,185,129,0.4);
}

.modern-approve-btn:active {
  transform: scale(0.92);
}
        `}</style>
        <div className="modern-members-container d-flex justify-content-center align-items-center">
          <CSpinner />
        </div>
      </>
    )
  }

  return (
    <>
      {/* Same design system used in vendor/members pages */}
      <style>{`
        .modern-members-container {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 24px;
          max-width: 1247px !important;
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
          from { transform: translateY(-20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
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
          white-space: nowrap;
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
          max-width: 480px;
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

        .modern-stats {
          display: flex;
          flex-direction: column;
          gap: 8px;
          min-width: 180px;
        }

        .modern-stat-pill {
          background: #f7fafc;
          border-radius: 999px;
          padding: 8px 16px;
          font-size: 13px;
          font-weight: 600;
          color: #4a5568;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .modern-stat-pill span {
          background: #667eea;
          color: white;
          border-radius: 999px;
          padding: 2px 10px;
          font-size: 12px;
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

        /* your shared button + password + no-data + pagination design */
        .modern-edit-btn {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        //   background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 13px;
          transition: all 0.3s ease;
          margin-bottom: 8px;
          width: 100%;
        }

        .modern-edit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(245, 158, 11, 0.4);
          color: white;
        }

        .modern-file-btn {
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 13px;
          transition: all 0.3s ease;
          width: 100%;
          color: white;
        }

        .modern-file-btn:hover {
          transform: translateY(-2px);
          color: white;
          box-shadow: 0 4px 6px rgba(15, 23, 42, 0.18);
        }

        .hospital-image-btn {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
        }

        .hospital-bill-btn {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
        }

        .upi-scanner-btn {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
        }

        .modern-delete-btn {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 13px;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          white-space: nowrap;
        }

        .modern-delete-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(239, 68, 68, 0.4);
          color: white;
        }

        .modern-password-toggle {
          background: #f7fafc;
          color: #4a5568;
          border: 1px solid #e2e8f0;
          border-radius: 8px 0 0 8px;
          padding: 8px 12px;
          font-weight: 600;
          font-size: 12px;
          transition: all 0.3s ease;
        }

        .modern-password-toggle:hover {
          background: #edf2f7;
          color: #2d3748;
        }

        .modern-password-input {
          border: 1px solid #e2e8f0;
          border-left: none;
          border-radius: 0 8px 8px 0;
          font-size: 13px;
          background: white;
        }

        .modern-no-data {
          background: linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(245, 158, 11, 0.1) 100%);
          border: 2px solid rgba(251, 191, 36, 0.3);
          border-radius: 12px;
          padding: 24px;
          text-align: center;
          color: #d97706;
          font-weight: 600;
        }

        .modern-pagination {
          background: white;
          border-radius: 12px;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
        }

        .modern-pagination-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 10px 20px;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .modern-pagination-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);
          color: white;
        }

        .modern-pagination-btn:disabled {
          background: #e2e8f0;
          color: #a0aec0;
          cursor: not-allowed;
        }

        .modern-pagination-text {
          font-weight: 600;
          color: #4a5568;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .modern-members-container { padding: 16px; }
          .modern-action-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .modern-search-group { max-width: 100%; }
          .modern-table-container { overflow-x: auto; }
          .modern-pagination {
            flex-direction: column;
            gap: 8px;
            text-align: center;
          }
        }
          /* Modal header – same gradient as main theme */
.modern-modal-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 16px 16px 0 0;
  padding: 18px 24px;
  border-bottom: none;
}

.modern-modal-title {
  font-size: 18px;
  font-weight: 700;
  margin: 0;
  color: #ffffff;
}

/* Modal body – clean spacing + soft background */
.modern-modal-body {
  padding: 20px 24px;
  background: #f7fafc;
}

/* Appointment table inside modal */
.modern-modal-table-wrapper {
  max-height: 420px;
  overflow-y: auto;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.modern-modal-table {
  width: 100%;
  margin: 0;
  border-collapse: collapse;
}

.modern-modal-table thead th {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  font-size: 13px;
  font-weight: 600;
  padding: 10px 12px;
  position: sticky;
  top: 0;
  z-index: 1;
}

.modern-modal-table tbody tr:nth-child(even) {
  background: #f9fafb;
}

.modern-modal-table tbody tr:hover {
  background: rgba(102, 126, 234, 0.06);
}

.modern-modal-table td {
  font-size: 13px;
  padding: 8px 12px;
  color: #4b5563;
}

/* Empty appointments state */
.modern-modal-empty {
  background: linear-gradient(
    135deg,
    rgba(59, 130, 246, 0.06) 0%,
    rgba(129, 140, 248, 0.06) 100%
  );
  border-radius: 12px;
  padding: 20px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: #1d4ed8;
  border: 1px dashed rgba(59, 130, 246, 0.35);
}

/* Small pill for appointment status (optional) */
.modern-status-pill {
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
}

.modern-status-pill.pending {
  background: rgba(234, 179, 8, 0.15);
  color: #92400e;
}

.modern-status-pill.completed {
  background: rgba(16, 185, 129, 0.15);
  color: #065f46;
}

.modern-status-pill.cancelled,
.modern-status-pill.canceled {
  background: rgba(248, 113, 113, 0.15);
  color: #b91c1c;
}

/* Responsive tweak */
@media (max-width: 768px) {
  .modern-modal-body {
    padding: 16px;
  }
}
  /* Horizontal scroll fix */
.modern-table-container {
  background: white;
  border-radius: 16px;
  padding: 0;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.08);
  overflow-x: auto;
}

.modern-table {
  width: 100%;
  min-width: 1200px;
}
  .modern-approve-btn {
  background: linear-gradient(135deg,#10b981 0%,#059669 100%);
  color: white;
  border: none;
  border-radius: 6px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.modern-approve-btn:hover {
  transform: translateY(-2px);
}

      `}</style>

      <div className="modern-members-container">
        {/* Page Header */}
        <div className="modern-page-header">
          <h1>Manage Users</h1>
          <p>View and manage all Aarogyadoot users and their appointments</p>
        </div>

        {/* Success Message */}
        {showMessage && (
          <div className="modern-alert success">
            {showMessage}
            <button
              onClick={() => setShowMessage('')}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                float: 'right',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              ×
            </button>
          </div>
        )}

        {/* Action Bar (same pattern as vendor/members) */}
        <div className="modern-action-bar">
          <button className="modern-create-btn" onClick={handleAddUser}>
            <CIcon icon={cilPlus} /> Create New User
          </button>

          <div className="modern-search-group">
            <CFormInput
              className="modern-search-input"
              value={searchString}
              onChange={(e) => setSearchString(e.target.value)}
              type="text"
              placeholder="Search by Name, Mobile Number, Email Address, Taluka, District, City..."
            />
            <button onClick={() => loadUsers(1)} className="modern-search-btn">
              <CIcon icon={cilSearch} /> Search
            </button>
          </div>

          <div className="modern-stats">
            <div className="modern-stat-pill">
              Total Records <span>{totalCount}</span>
            </div>
            <div className="modern-stat-pill">
              Total Pages <span>{totalPages}</span>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="modern-table-container">
          <div style={{ overflowX: 'auto', width: '100%' }}>
            {users.length > 0 ? (
              <table className="modern-table">
                <thead>
                  <tr>
                    <th className="text-center">
                      <CIcon icon={cilPeople} />
                    </th>
                    <th>Name</th>
                    <th>Aarogyadoot User ID</th>
                    <th>
                      <CIcon icon={cilCalendar} /> Since
                    </th>
                    {showPatientFacilityColumns && (
                      <>
                        <th className="text-center">👤 Patient Name</th>
                        <th className="text-center">👥 Relation</th>
                        <th className="text-center">👤 Patient Image/Photo</th>
                        <th className="text-center">🏥 Hospital Name</th>
                        <th className="text-center">📞 Hospital Phone</th>
                        <th className="text-center">🧾 Hospital Bill</th>
                        <th className="text-center">💰 Bill Amount</th>
                        <th className="text-center">💳 UPI Scanner</th>
                        <th className="text-center">💵 Admin Paid</th>
                        <th className="text-center">📷 Payment Screenshot</th>
                        <th className="text-center">Payment Action</th>
                      </>
                    )}
                    {!showPatientFacilityColumns && (
                      <>
                        <th>Member ID</th>
                        <th>
                          <CIcon icon={cilLocationPin} /> Address
                        </th>
                        <th className="text-center">💳 Payment Status</th>
                        <th className="text-center">
                          <CIcon icon={cilCalendar} /> Appointments
                        </th>
                      </>
                    )}
                    {!showPatientFacilityColumns && (
                      <>
                        <th className="text-center">Actions</th>
                        <th className="text-center">Delete Account</th>
                      </>
                    )}
                    {showPatientFacilityColumns && <th className="text-center">Delete Facilities</th>}
                      </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr key={index}>
                      <td data-label="#" style={{ textAlign: 'center' }}>
                        <div className="avatar avatar-md">{(currentPage - 1) * 10 + index + 1}</div>
                      </td>
                      <td data-label="Name">
                        <div>
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="small text-body-secondary text-nowrap">
                          <span>
                            <CIcon icon={cilMobile} /> {user.mobileNumber} |{' '}
                            <CIcon icon={cilEnvelopeOpen} /> {user.email}
                          </span>
                        </div>
                        {user.subscriptionType === 'Silver' && (
                          <span className="badge bg-dark btn-sm">Silver</span>
                        )}
                        {user.subscriptionType === 'Golden' && (
                          <span className="badge bg-warning btn-sm">Golden</span>
                        )}
                      </td>
                      <td className="text-center" data-label="User ID">
                        <span
                          style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontWeight: '600',
                            fontSize: '13px',
                            display: 'inline-block',
                            minWidth: '150px',
                          }}
                        >
                          {user.aarogyadootCardNumber || user.aarogyadootUserId || 'N/A'}{' '}
                        </span>
                      </td>
                      <td data-label="Since">{new Date(user.added_at).toLocaleDateString()}</td>

                      {showPatientFacilityColumns && (
                        <>
                          <td data-label="Patient Name" className="text-center">
                            {user.patientName || 'N/A'}
                          </td>
                          <td data-label="Relation" className="text-center">
                            {user.relation || 'Self'}
                          </td>
                          <td data-label="Patient Image/Photo" className="text-center">
                            {user.patientImage ? (
                              <button
                                type="button"
                                className="modern-file-btn hospital-image-btn"
                                onClick={() => openUploadedFile(user.patientImage)}
                              >
                               📸 View
                              </button>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td data-label="Hospital Name" className="text-center">
                            {user.hospitalName || 'N/A'}
                          </td>
                          <td data-label="Hospital Phone" className="text-center">
                            {user.hospitalPhone || 'N/A'}
                          </td>
                          <td data-label="Hospital Bill" className="text-center">
                            {user.hospitalBillPhoto ? (
                              <button
                                type="button"
                                className="modern-file-btn hospital-bill-btn"
                                onClick={() => openUploadedFile(user.hospitalBillPhoto)}
                              >
                               📸 View
                              </button>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td data-label="Bill Amount" className="text-center">
                            {user.billAmount ? `₹${user.billAmount}` : 'N/A'}
                          </td>
                          <td data-label="UPI Scanner" className="text-center">
                            {user.upiScannerPhoto ? (
                              <button
                                type="button"
                                className="modern-file-btn upi-scanner-btn"
                                onClick={() => openUploadedFile(user.upiScannerPhoto)}
                              >
                               📸 View
                              </button>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td data-label="Admin Paid" className="text-center">
                            {user.adminPaymentAmount ? `₹${user.adminPaymentAmount}` : 'N/A'}
                          </td>
                          <td data-label="Payment Screenshot" className="text-center">
                            {user.adminPaymentScreenshot ? (
                              <button
                                type="button"
                                className="modern-file-btn hospital-image-btn"
                                onClick={() => openUploadedFile(user.adminPaymentScreenshot)}
                              >
                               📸 View
                              </button>
                            ) : (
                              'N/A'
                            )}
                          </td>
                          <td data-label="Payment Action" className="text-center">
                            <button
                              type="button"
                              className="modern-edit-btn"
                              onClick={() => handleOpenPaymentEditModal(user)}
                            >
                              {user.adminPaymentScreenshot || user.adminPaymentAmount
                                ? 'Edit Payment'
                                : 'Add Payment'}
                            </button>
                          </td>
                        </>
                      )}

                      {!showPatientFacilityColumns && (
                        <>
                          <td className="text-center" data-label="Member ID">
                            <span
                              style={{
                                background: '#f1f5f9',
                                color: '#334155',
                                padding: '6px 12px',
                                borderRadius: '8px',
                                fontWeight: '600',
                                fontSize: '13px',
                                display: 'inline-block',
                                minWidth: '120px',
                              }}
                            >
                              {user.memberCode ? user.memberCode : 'NO'}
                            </span>
                          </td>
                          <td data-label="Address" className="small addressText">
                            {user.addressLine1}, <br />
                            {user.addressLine2},
                            <br />
                            {user.taluka}, {user.district}, {user.city},
                            <br />
                            {user.state}, {user.pinCode}
                          </td>
                          <td data-label="Payment Status" className="text-center">
                            {(() => {
                              const statusRaw = user.paymentStatus ?? ''
                              const status =
                                typeof statusRaw === 'string'
                                  ? statusRaw.trim().toLowerCase()
                                  : ''

                              const isPaid = status === 'paid'

                              const hasScreenshot = !!(
                                user.paymentReceiptImage || user.paymentScreenshot
                              )

                              const displayUserId =
                                user.aarogyadootCardNumber || user.aarogyadootUserId || ''
                              const validId =
                                displayUserId &&
                                !['n/a', 'no', 'null', ''].includes(
                                  displayUserId.toLowerCase()
                                )

                              return (
                                <div
                                  style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '8px',
                                    alignItems: 'center',
                                  }}
                                >
                                  <span
                                    style={{
                                      padding: '6px 12px',
                                      borderRadius: '999px',
                                      fontSize: '12px',
                                      fontWeight: '600',
                                      backgroundColor: isPaid
                                        ? 'rgba(16,185,129,0.15)'
                                        : 'rgba(234,179,8,0.15)',
                                      color: isPaid ? '#065f46' : '#92400e',
                                    }}
                                  >
                                    {isPaid ? '✓ Paid' : '⏳ Pending'}
                                  </span>

                                  {hasScreenshot && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleViewPaymentScreenshot(
                                          user.paymentReceiptImage || user.paymentScreenshot
                                        )
                                      }
                                    >
                                      📸 View
                                    </button>
                                  )}

                                  {hasScreenshot && isPaid && !validId && (
                                    <button
                                      className="modern-approve-btn"
                                      onClick={() => {
                                        console.log('CLICKED', user.user_id)
                                        handleApproveUser(user)
                                      }}
                                    >
                                      ✅ Approve
                                    </button>
                                  )}
                                </div>
                              )
                            })()}
                          </td>
                          <td data-label="Appointments" className="text-center">
                            <button
                              type="button"
                              className="modern-edit-btn"
                              onClick={() => handleOpenAppointmentListModal(user)}
                            >
                              <CIcon icon={cilList} /> View <strong>{user.appointmentCount}</strong>
                            </button>
                          </td>
                        </>
                      )}

                      {!showPatientFacilityColumns && (
                        <>
                          {/* Actions column – Edit + Password with shared design */}
                          <td data-label="Actions" className="text-center">
                            <button
                              type="button"
                              className="modern-edit-btn"
                              onClick={() => handleEditUser(user)}
                            >
                              Edit
                            </button>

                            <div className="input-group">
                              <button
                                type="button"
                                className="modern-password-toggle"
                                onClick={() => togglePasswordVisibility(user.user_id)}
                              >
                                {showPassword[user.user_id] ? 'Hide Password' : 'Show Password'}
                              </button>
                              <input
                                type="text"
                                readOnly
                                className="form-control modern-password-input"
                                value={showPassword[user.user_id] ? user.password : '*****'}
                              />
                            </div>
                          </td>

                          {/* Delete Account column */}
                          <td data-label="Delete Account" className="text-center">
                            <button
                              type="button"
                              className="modern-delete-btn"
                              onClick={() => handleDeleteClick(user, 'user')}
                              title="Delete this user account"
                            >
                              <CIcon icon={cilTrash} /> Delete
                            </button>
                          </td>
                        </>
                      )}
                      {showPatientFacilityColumns && (
                        <td data-label="Delete Facilities" className="text-center">
                          <button
                            type="button"
                            className="modern-delete-btn"
                            onClick={() => handleDeleteClick(user, 'facilities')}
                            title="Delete patient facilities only"
                          >
                            <CIcon icon={cilTrash} /> Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="modern-no-data">
                <CIcon icon={cilWarning} /> No Data Found!
              </div>
            )}
          </div>
        </div>

        {/* Pagination with shared design */}
        <div className="modern-pagination">
          <button
            type="button"
            className="modern-pagination-btn"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Previous
          </button>
          <span className="modern-pagination-text">
            Page {currentPage} of {totalPages}
          </span>
          <button
            type="button"
            className="modern-pagination-btn"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next
          </button>
        </div>

        {/* Add / Edit User Modal */}
        <CModal
          className="modal-lg"
          backdrop="static"
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
        >
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              {formMode === 'add' ? 'Add User' : 'Edit User'}
            </CModalTitle>
          </CModalHeader>
          <CModalBody className="modern-modal-body">
            <UserFields userRole="user" initialData={currentUser} onSave={handleSaveUser} />
          </CModalBody>
        </CModal>

        <CModal
          visible={paymentEditModalVisible}
          onClose={handleClosePaymentEditModal}
          centered
        >
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              Update Patient Payment
            </CModalTitle>
          </CModalHeader>
          <CModalBody className="modern-modal-body">
            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '14px', color: '#718096', marginBottom: '6px' }}>
                  Patient
                </div>
                <div style={{ fontWeight: '600', color: '#1f2d5e' }}>
                  {facilityRecordForPayment?.patientName || 'N/A'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '14px', color: '#718096', marginBottom: '6px' }}>
                  Hospital
                </div>
                <div style={{ fontWeight: '600', color: '#1f2d5e' }}>
                  {facilityRecordForPayment?.hospitalName || 'N/A'}
                </div>
              </div>

              <div>
                <label
                  htmlFor="adminPaymentAmount"
                  style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#1f2d5e',
                    marginBottom: '8px',
                  }}
                >
                  Admin Paid Amount
                </label>
                <CFormInput
                  id="adminPaymentAmount"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter admin paid amount"
                  value={facilityPaymentForm.adminPaymentAmount}
                  onChange={(e) =>
                    setFacilityPaymentForm((prev) => ({
                      ...prev,
                      adminPaymentAmount: e.target.value,
                    }))
                  }
                />
              </div>

              <div>
                <label
                  htmlFor="adminPaymentScreenshot"
                  style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#1f2d5e',
                    marginBottom: '8px',
                  }}
                >
                  Payment Screenshot / Receipt
                </label>
                <input
                  id="adminPaymentScreenshot"
                  type="file"
                  className="form-control"
                  accept="image/*,.pdf"
                  onChange={(e) =>
                    setFacilityPaymentForm((prev) => ({
                      ...prev,
                      adminPaymentScreenshot: e.target.files?.[0] || null,
                    }))
                  }
                />
                <div style={{ fontSize: '13px', color: '#718096', marginTop: '8px' }}>
                  Selected:{' '}
                  {facilityPaymentForm.adminPaymentScreenshot
                    ? getDisplayName(facilityPaymentForm.adminPaymentScreenshot)
                    : facilityRecordForPayment?.adminPaymentScreenshot
                      ? getDisplayName(facilityRecordForPayment.adminPaymentScreenshot)
                      : 'No file uploaded'}
                </div>
                {facilityRecordForPayment?.adminPaymentScreenshot && (
                  <button
                    type="button"
                    className="modern-file-btn hospital-image-btn"
                    style={{ marginTop: '10px' }}
                    onClick={() =>
                      window.open(
                        facilityRecordForPayment.adminPaymentScreenshot,
                        '_blank',
                        'noopener,noreferrer'
                      )
                    }
                  >
                    📸 View Current File
                  </button>
                )}
              </div>
            </div>
          </CModalBody>
          <div
            style={{
              padding: '16px 24px',
              background: '#f7fafc',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
            }}
          >
            <CButton
              color="light"
              onClick={handleClosePaymentEditModal}
              style={{ borderRadius: '8px', fontWeight: '600' }}
            >
              Cancel
            </CButton>
            <CButton
              color="primary"
              onClick={handleSaveFacilityPayment}
              disabled={isSavingFacilityPayment}
              style={{ borderRadius: '8px', fontWeight: '600' }}
            >
              {isSavingFacilityPayment ? 'Saving...' : 'Save Payment'}
            </CButton>
          </div>
        </CModal>

        {/* Appointments Modal */}
        <CModal
          className="modal-lg"
          visible={appointmentListModalVisible}
          onClose={() => setAppointmentListModalVisible(false)}
        >
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              Appointment details for {currentUser?.firstName} {currentUser?.lastName}
            </CModalTitle>
          </CModalHeader>
          <CModalBody className="modern-modal-body">
            {appointments.length > 0 ? (
              <div className="modern-modal-table-wrapper">
                <CTable className="modern-modal-table" striped hover>
                  {/* ...same table content... */}
                </CTable>
              </div>
            ) : (
              <div className="modern-modal-empty">No appointments found!</div>
            )}
          </CModalBody>
        </CModal>

        {/* Delete Confirmation Modal */}
        <CModal
          visible={deleteConfirmModalVisible}
          onClose={() => setDeleteConfirmModalVisible(false)}
          centered
        >
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              {deleteTargetType === 'facilities'
                ? 'Delete Patient Facilities?'
                : 'Delete User Account?'}
            </CModalTitle>
          </CModalHeader>
          <CModalBody className="modern-modal-body">
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <CIcon
                icon={cilWarning}
                size="2xl"
                style={{ color: '#ef4444', marginBottom: '16px' }}
              />
              <p
                style={{
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#1f2d5e',
                  marginBottom: '8px',
                }}
              >
                {deleteTargetType === 'facilities'
                  ? 'Are you sure you want to delete only this patient facilities information?'
                  : 'Are you sure you want to delete this account?'}
              </p>
              <p style={{ fontSize: '14px', color: '#718096', marginBottom: '16px' }}>
                <strong>
                  {userToDelete?.firstName} {userToDelete?.lastName}
                </strong>
              </p>
              <p style={{ fontSize: '13px', color: '#ef4444', fontWeight: '600' }}>
                ⚠️ This action cannot be undone!
              </p>
            </div>
          </CModalBody>
          <div
            style={{
              padding: '16px 24px',
              background: '#f7fafc',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
            }}
          >
            <CButton
              color="light"
              onClick={() => setDeleteConfirmModalVisible(false)}
              style={{ borderRadius: '8px', fontWeight: '600' }}
            >
              Cancel
            </CButton>
            <CButton
              color="danger"
              onClick={confirmDelete}
              style={{
                borderRadius: '8px',
                fontWeight: '600',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              }}
            >
              {deleteTargetType === 'facilities' ? 'Delete Facilities' : 'Delete Account'}
            </CButton>
          </div>
        </CModal>

        {/* Payment Screenshot Modal */}
        <CModal
          size="lg"
          visible={paymentScreenshotModalVisible}
          onClose={() => {
            setPaymentScreenshotModalVisible(false)
            setSelectedPaymentScreenshot(null)
          }}
          centered
        >
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              💳 Payment Receipt / Screenshot
            </CModalTitle>
          </CModalHeader>
          <CModalBody className="modern-modal-body">
            {selectedPaymentScreenshot ? (
              <div style={{ textAlign: 'center' }}>
                {selectedPaymentScreenshot ? (
                  <img
                    src={selectedPaymentScreenshot}
                    alt="Payment Screenshot"
                    style={{
                      maxWidth: '100%',
                      maxHeight: '600px',
                      borderRadius: '12px',
                      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      padding: '40px',
                      background: '#f7fafc',
                      borderRadius: '12px',
                      color: '#718096',
                      fontSize: '14px',
                    }}
                  >
                    No screenshot available
                  </div>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#718096' }}>
                No screenshot available
              </div>
            )}
          </CModalBody>
          <div
            style={{
              padding: '16px 24px',
              background: '#f7fafc',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
            }}
          >
            <CButton
              color="light"
              onClick={() => {
                setPaymentScreenshotModalVisible(false)
                setSelectedPaymentScreenshot(null)
              }}
              style={{ borderRadius: '8px', fontWeight: '600' }}
            >
              Close
            </CButton>
          </div>
        </CModal>
      </div>
    </>
  )
}

export default AdminManageUsers

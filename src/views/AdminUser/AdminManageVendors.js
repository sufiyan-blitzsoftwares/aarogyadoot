import React, { useEffect, useState } from 'react'
import axios from 'axios'
import {
    CButton,
    CModal,
    CModalHeader,
    CModalTitle,
    CModalBody,
    CAlert,
    CCol,
    CCard,
    CCardHeader,
    CCardBody,
    CCardTitle,
    CCardText,
    CSpinner,
    CFormInput,
} from '@coreui/react'
import VendorFields from '../../layout/VendorFields'
import CIcon from '@coreui/icons-react'
import { cilCalendar, cilLocationPin, cilMobile, cilPeople, cilPhone, cilPlus, cilSearch, cilTrash, cilWarning } from '@coreui/icons'

const AdminManageVendors = () => {
    const [isLoading, setIsLoading] = useState(true)
    const [vendors, setVendors] = useState([])
    const [totalCount, setTotalCount] = useState(0)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [modalVisible, setModalVisible] = useState(false)
    const [formMode, setFormMode] = useState('add') // 'add' or 'edit'
    const [currentVendor, setCurrentVendor] = useState(null)
    const [deleteConfirmVisible, setDeleteConfirmVisible] = useState(false)
    const [vendorToDelete, setVendorToDelete] = useState(null)
    const [showMessage, setShowMessage] = useState('')
    const [searchString, setSearchString] = useState("");

    const [showPassword, setShowPassword] = useState([])

    const togglePasswordVisibility = (vendor_id) => {
        let values = { ...showPassword }
        const id = vendor_id
        if (values[id]) {
            values[id] = false
        } else {
            values[id] = true
        }
        setShowPassword({ ...values })
    }

    useEffect(() => {
        loadVendor(currentPage);
        const params = new URLSearchParams(location.search);
        const message = params.get('message');
        if (message) {
            setShowMessage(decodeURIComponent(message));
            // Use a timeout to hide the message after a few seconds
            setTimeout(() => {
                setShowMessage('');
                // Optional: remove the query parameter from the URL without reloading
                window.history.replaceState({}, document.title, "/manage-vendors");
            }, 5000);
        }
    }, [currentPage, location.search]);

    const loadVendor = async (page) => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}get-vendors.php`, {
                params: { page, searchString: searchString },
            })
            setIsLoading(false)
            setVendors(response.data.vendors)
            setTotalCount(response.data.total_count)
            setTotalPages(response.data.total_pages)
            return response.data
        } catch (error) {
            console.error('Error loading vendor:', error)
            return null
        }
    }

    const handleAddVendor = () => {
        setFormMode('add')
        setCurrentVendor(null)
        setModalVisible(true)
    }

    const handleEditVendor = (vendor) => {
        setFormMode('edit')
        setCurrentVendor(vendor)
        setModalVisible(true)
    }

    const handleDeleteVendorClick = (vendor) => {
        setVendorToDelete(vendor)
        setDeleteConfirmVisible(true)
    }

    const handleDeleteVendor = async () => {
        if (!vendorToDelete) {
            return
        }

        const vendor = vendorToDelete
        const vendorLabel = vendor.vendorFirmName || vendor.vendorName || `vendor #${vendor.vendor_id}`

        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}delete-vendor.php`, {
                vendor_id: vendor.vendor_id,
            })

            if (response.data.status === 'success') {
                setShowMessage(response.data.message || 'Vendor deleted successfully!')
                setDeleteConfirmVisible(false)
                setVendorToDelete(null)

                const refreshed = await loadVendor(currentPage)
                if (refreshed?.total_pages && currentPage > refreshed.total_pages) {
                    setCurrentPage(refreshed.total_pages)
                }

                setTimeout(() => {
                    setShowMessage('')
                }, 1000)

                return
            }

            window.alert(response.data.message || 'Failed to delete vendor.')
        } catch (error) {
            console.error('Error deleting vendor:', error)
            window.alert(error?.response?.data?.message || 'Failed to delete vendor.')
        }
    }

    const handlePageChange = (page) => {
        window.scroll(0, 0);
        setCurrentPage(page)
    }

    const handleSaveVendor = (savedVendor) => {
        if (formMode === 'add') {
            loadVendor(currentPage)
            setShowMessage('Added successfully!')
        } else {
            loadVendor(currentPage)
            setShowMessage('Updated successfully!')
        }
        setModalVisible(false)
        setTimeout(() => {
            setShowMessage('')
        }, 1000)
    }

    if (isLoading) {
        return (
            <div className="modern-loader-container">
                <div className="modern-spinner"></div>
                <p style={{ marginTop: '16px', color: '#667eea', fontWeight: '600' }}>Loading vendors...</p>
            </div>
        )
    }

    return (
        <>
            <style>{`
                .modern-vendors-container {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    min-height: 100vh;
                    padding: 24px;
                    max-width: 1246px !important;
                    margin-left: auto !important;
                    margin-right: auto !important;
                    padding-left: 0.5rem !important;
                    padding-right: 0.5rem !important;
                }

                .modern-loader-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    min-height: 60vh;
                }

                .modern-spinner {
                    width: 50px;
                    height: 50px;
                    border: 4px solid #e2e8f0;
                    border-top-color: #667eea;
                    border-radius: 50%;
                    animation: spin 0.8s linear infinite;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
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

                .modern-alert-success {
                    background: linear-gradient(135deg, #10b981 0%, #059669 100%);
                    color: white;
                    border: none;
                    border-radius: 12px;
                    padding: 16px 20px;
                    margin-bottom: 20px;
                    box-shadow: 0 4px 6px -1px rgba(16, 185, 129, 0.3);
                    font-weight: 600;
                    animation: slideIn 0.3s ease-out;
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

                .modern-search-card {
                    background: white;
                    border-radius: 16px;
                    padding: 24px;
                    margin-bottom: 20px;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
                }

                .modern-search-title {
                    font-size: 16px;
                    font-weight: 700;
                    color: #1a202c;
                    margin-bottom: 12px;
                }

                .modern-search-input {
                    border: 2px solid #e2e8f0;
                    border-radius: 10px;
                    padding: 12px 16px;
                    font-size: 14px;
                    transition: all 0.3s ease;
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
                    padding: 12px 24px;
                    font-weight: 600;
                    font-size: 14px;
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    transition: all 0.3s ease;
                }

                .modern-search-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);
                    color: white;
                }

                .modern-stats-box {
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
                    border-radius: 12px;
                    padding: 16px;
                    margin-bottom: 12px;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    transition: all 0.3s ease;
                }

                .modern-stats-box:hover {
                    transform: translateX(4px);
                }

                .modern-stats-label {
                    font-size: 14px;
                    font-weight: 600;
                    color: #4a5568;
                }

                .modern-stats-badge {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border-radius: 20px;
                    padding: 6px 16px;
                    font-weight: 700;
                    font-size: 14px;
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
                    font-size: 14px;
                    padding: 16px;
                    border: none;
                }

                .modern-table tbody tr {
                    border-bottom: 1px solid #e2e8f0;
                    transition: all 0.3s ease;
                }

                .modern-table tbody tr:hover {
                    background: rgba(102, 126, 234, 0.05);
                }

                .modern-table tbody td {
                    padding: 16px;
                    vertical-align: middle;
                }

                .modern-avatar {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 700;
                    font-size: 16px;
                }

                .modern-vendor-name {
                    font-weight: 700;
                    color: #1a202c;
                    font-size: 15px;
                    margin-bottom: 4px;
                }

                .modern-vendor-type {
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
                    color: #667eea;
                    padding: 4px 12px;
                    border-radius: 20px;
                    font-size: 12px;
                    font-weight: 600;
                    display: inline-block;
                }

                .modern-vendor-contact {
                    color: #718096;
                    font-size: 13px;
                    margin-top: 4px;
                }

                .modern-address-text {
                    color: #4a5568;
                    font-size: 13px;
                    line-height: 1.6;
                }

                .modern-edit-btn {
                    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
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

                .modern-delete-btn {
                    background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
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

                .modern-delete-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 4px 6px rgba(239, 68, 68, 0.35);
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

                .modern-action-bar {
  background: #ffffff;
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

/* container for search + stats on the right */
.modern-action-right {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  justify-content: flex-end;
  flex-wrap: wrap;
}

/* search group */
.modern-search-group {
  display: flex;
  gap: 8px;
  flex: 1;
  min-width: 240px;
}

.modern-search-input {
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 14px;
  flex: 1;
}

.modern-search-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  outline: none;
}

.modern-search-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 10px 20px;
  font-weight: 600;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  transition: all 0.3s ease;
}

.modern-search-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);
}

/* stats */
.modern-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 150px;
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
  color: #ffffff;
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 12px;
}

/* ðŸ”§ MOBILE FIXES */
@media (max-width: 768px) {
  .modern-action-bar {
    flex-direction: column;
    align-items: stretch;
  }

  .modern-create-btn {
    width: 100%;
    justify-content: center;
  }

  .modern-action-right {
    flex-direction: column;
    align-items: stretch;
  }

  .modern-search-group {
    width: 100%;
  }

  .modern-stats {
    width: 100%;
  }

  .modern-stat-pill {
    justify-content: space-between;
  }
}


                .modern-modal-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 16px 16px 0 0;
  padding: 18px 24px;
  border-bottom: none;
}

.modern-modal-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
  color: #ffffff;
}

.modern-modal-body {
  padding: 20px 24px;
  background: #f7fafc;
}


                @media (max-width: 768px) {
                    .modern-vendors-container {
                        padding: 16px;
                    }

                    .modern-table-container {
                        overflow-x: auto;
                    }

                    .modern-pagination {
                        flex-direction: column;
                        gap: 12px;
                    }
                }
            `}</style>

            <div className="modern-vendors-container">
                {showMessage && (
                    <div className="modern-alert-success">
                        âœ“ {showMessage}
                    </div>
                )}

                {/* Page Header */}
                <div className="modern-page-header">
                    <h1>Manage Vendors</h1>
                    <p>View and manage all registered healthcare vendors</p>
                </div>

                {/* Action Bar */}
                {/* Action Bar (side-by-side layout like other pages) */}
<div className="modern-action-bar d-flex align-items-center justify-content-between flex-wrap">

  {/* Left: Create Vendor Button */}
  <button className="modern-create-btn" onClick={handleAddVendor}>
    <CIcon icon={cilPlus} /> Create New Vendor
  </button>

  {/* Right: Search + Stats */}
  <div className="d-flex align-items-center gap-3 flex-wrap">

    {/* Search Input + Button */}
    <div className="modern-search-group">
      <CFormInput
        className="modern-search-input"
        value={searchString}
        onChange={(e) => setSearchString(e.target.value)}
        type="text"
        placeholder="Search by Vendor ID, Name, Mobile, Taluka, City, District..."
      />

      <button className="modern-search-btn" onClick={() => loadVendor(1)}>
        <CIcon icon={cilSearch} /> Search
      </button>
    </div>

    {/* Stats Section */}
    <div className="modern-stats">
      <div className="modern-stat-pill">
        Total Records <span>{totalCount}</span>
      </div>

      <div className="modern-stat-pill">
        Total Pages <span>{totalPages}</span>
      </div>
    </div>

  </div>
</div>


                {/* Vendors Table */}
                <div className="modern-table-container">
                    {vendors.length > 0 ? (
                        <div className="table-responsive">
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th className="text-center"><CIcon icon={cilPeople} /></th>
                                        <th>Vendor Details</th>
                                        <th>Vendor ID</th>
                                        <th><CIcon icon={cilLocationPin} /> Address</th>
                                        <th><CIcon icon={cilCalendar} /> Joined</th>
                                        <th className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {vendors.map((vendor, index) => (
                                        <tr key={vendor.vendor_id}>
                                            <td className="text-center">
                                                <div className="modern-avatar">
                                                    {((currentPage - 1) * 10) + index + 1}
                                                </div>
                                            </td>
                                            <td>
                                                <div className="modern-vendor-name">{vendor.vendorFirmName}</div>
                                                <span className="modern-vendor-type">{vendor.vendorType}</span>
                                                <div className="modern-vendor-contact">
                                                    {vendor.vendorName} | <CIcon icon={cilMobile} /> {vendor.mobileNumber}
                                                </div>
                                            </td>
                                            <td>
                                                <div
                                                    style={{
                                                        display: 'inline-block',
                                                        padding: '6px 12px',
                                                        borderRadius: '999px',
                                                        background: '#eef2ff',
                                                        color: '#4338ca',
                                                        fontWeight: 700,
                                                        letterSpacing: '0.04em',
                                                    }}
                                                >
                                                    {vendor.aarogyadootVendorId || `ADV${String(vendor.vendor_id).padStart(4, '0')}`}
                                                </div>
                                            </td>
                                            <td className="modern-address-text">
                                                {vendor.addressLine1}, {vendor.addressLine2},<br />
                                                {vendor.taluka}, {vendor.district}, {vendor.city},<br />
                                                {vendor.state}, {vendor.pinCode}
                                            </td>
                                            <td>{new Date(vendor.added_at).toLocaleDateString()}</td>
                                            <td>
                                                <button
                                                    className="modern-edit-btn"
                                                    onClick={() => handleEditVendor(vendor)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    className="modern-delete-btn"
                                                    onClick={() => handleDeleteVendorClick(vendor)}
                                                >
                                                    <CIcon icon={cilTrash} /> Delete
                                                </button>
                                                <div className="input-group">
                                                    <button
                                                        className="modern-password-toggle"
                                                        onClick={() => togglePasswordVisibility(vendor.vendor_id)}
                                                    >
                                                        {showPassword[vendor.vendor_id] ? `Hide` : `Show`}
                                                    </button>
                                                    <input
                                                        type="text"
                                                        readOnly
                                                        className="form-control modern-password-input"
                                                        value={showPassword[vendor.vendor_id] ? vendor.password : "#####"}
                                                    />
                                                </div>
                                                
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="modern-no-data">
                            <CIcon icon={cilWarning} size="xl" /> No vendors found. Try adjusting your search criteria.
                        </div>
                    )}
                </div>

                {/* Pagination */}
                <div className="modern-pagination">
                    <button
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
                        className="modern-pagination-btn"
                        disabled={currentPage === totalPages}
                        onClick={() => handlePageChange(currentPage + 1)}
                    >
                        Next
                    </button>
                </div>

                <CModal
  className="modal-lg"
  backdrop="static"
  visible={modalVisible}
  onClose={() => setModalVisible(false)}
>
  <CModalHeader className="modern-modal-header">
    <CModalTitle className="modern-modal-title">
      {formMode === 'add' ? 'Add Vendor' : 'Edit Vendor'}
    </CModalTitle>
  </CModalHeader>
  <CModalBody className="modern-modal-body">
    <VendorFields
      initialData={currentVendor}
      onSave={handleSaveVendor}
    />
  </CModalBody>
</CModal>

                <CModal
                    backdrop="static"
                    visible={deleteConfirmVisible}
                    onClose={() => {
                        setDeleteConfirmVisible(false)
                        setVendorToDelete(null)
                    }}
                >
                    <CModalHeader className="modern-modal-header">
                        <CModalTitle className="modern-modal-title">Delete Vendor</CModalTitle>
                    </CModalHeader>
                    <CModalBody className="modern-modal-body">
                        <p style={{ marginBottom: '16px', color: '#1a202c', fontWeight: 600 }}>
                            Are you sure you want to delete{' '}
                            <span style={{ color: '#dc2626' }}>
                                {vendorToDelete?.vendorFirmName || vendorToDelete?.vendorName || 'this vendor'}
                            </span>
                            ?
                        </p>
                        <p style={{ marginBottom: '24px', color: '#4a5568' }}>
                            This will also remove the linked login and appointments.
                        </p>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
                            <button
                                className="modern-pagination-btn"
                                onClick={() => {
                                    setDeleteConfirmVisible(false)
                                    setVendorToDelete(null)
                                }}
                            >
                                Cancel
                            </button>
                            <button
                                className="modern-delete-btn"
                                style={{ width: 'auto', marginBottom: 0, padding: '10px 20px' }}
                                onClick={handleDeleteVendor}
                            >
                                <CIcon icon={cilTrash} /> Delete
                            </button>
                        </div>
                    </CModalBody>
                </CModal>

            </div>
        </>
    )
}

export default AdminManageVendors
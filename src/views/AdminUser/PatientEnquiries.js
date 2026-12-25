import { useEffect, useState } from 'react'

import {
    CButton,
    CModal,
    CModalBody,
    CModalHeader,
    CModalFooter,
    CFormSelect,
    CTable,
    CTableHead,
    CTableRow,
    CTableHeaderCell,
    CTableBody,
    CTableDataCell,
    CSpinner,
    CModalTitle,
    CForm,
    CFormTextarea,
    CFormInput,
    CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import axios from 'axios'

import { cilCalendarCheck, cilListFilter, cilPencil, cilPlus, cilTrash } from '@coreui/icons'
import Select from 'react-select'

const PatientEnquiries = ({ closed, vendorService, vendorId, type }) => {
    const [users, setUsers] = useState([])
    const [vendors, setVendors] = useState([])
    const [inquiries, setInquiries] = useState([])
    const [inquiryPage, setInquiryPage] = useState(1)
    const [inquiryTotalPages, setInquiryTotalPages] = useState(1)
    const [isInquiryLoading, setIsInquiryLoading] = useState(false)

    const [visible, setVisible] = useState(false)
    const [userFilter, setUserFilter] = useState('')
    const [vendorFilter, setVendorFilter] = useState('')
    const [appointmentModalVisible, setAppointmentModalVisible] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [currentVendorService, setCurrentVendorService] = useState(vendorService)
    const [errors, setErrors] = useState({})
    const [appointments, setAppointments] = useState([])

    const [showMessage, setShowMessage] = useState('')

    const handleChange = (e) => {
        if (e.target) {
            // For standard form elements like input, textarea, etc.
            const { name, value } = e.target;
            setFormData({ ...formData, [name]: value });
        } else {
            // For React Select (or similar libraries)
            const { name, value } = e || {}; // `e` will be the selected option
            setFormData({ ...formData, [name]: value });
        }
    };

    const validate = () => {
        const formErrors = {}
        let requiredFields = ['appointmentUserId', 'appointmentDetails', 'appointmentDate']

        requiredFields.forEach((field) => {
            if (!formData[field]) {
                formErrors[field] = 'This field is required'
            }
        })

        setErrors(formErrors)
        return Object.keys(formErrors).length === 0
    }

    const [formData, setFormData] = useState({
        appointmentUserId: '',
        appointmentDetails: '',
        appointmentDate: '',
        appointmentStatus: '',
    })

    const loadInquiries = async (page = 1, user_id = '', vendor_id = vendorId) => {
        setIsInquiryLoading(true)
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}get-inquiries.php`, {
                params: { page, user_id, vendor_id, type, closed },
            })
            setInquiries(response.data.appointments)
            setInquiryTotalPages(response.data.total_pages)
            setInquiryPage(response.data.current_page)
        } catch (error) {
            console.error('Error loading inquiries:', error)
        } finally {
            setIsInquiryLoading(false)
        }
    }

    const loadUsers = async () => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}get-users-list.php`, { params: { type: type } })
            setUsers(response.data.users)
            setVendors(response.data.vendors)
        } catch (error) {
            console.error('Error loading users:', error)
        }
    }

    useEffect(() => {
        if (visible || vendorId) {
            loadInquiries(inquiryPage)
            loadUsers(type)
        }
    }, [type, inquiryPage, visible])

    useEffect(() => {
        if (showMessage.length > 0) {
            loadInquiries(inquiryPage)
            setUserFilter('')
        }
    }, [showMessage])

    const handleFilterChange = () => {
        loadInquiries(1, userFilter?.value, vendorFilter?.value)
    }

    const handleCreateAppointment = async () => {
        if (validate()) {
            try {
                const response = await axios.post(
                    `${import.meta.env.VITE_API_URL}create-appointment.php`,
                    {
                        vendor_id: vendorId,
                        formData,
                    },
                )
                if (response.data.status === 'success') {
                    setShowMessage('Appointment created successfully!')
                    formData.appointmentUserId = ''
                    formData.appointmentDetails = ''
                    formData.appointmentDate = ''
                    formData.appointmentStatus = 'Pending'
                    setTimeout(() => setShowMessage(''), 3000)
                } else {
                    console.error('Error creating appointment:', response.data.message)
                }
            } catch (error) {
                console.error('Error creating appointment:', error)
            } finally {
                setAppointmentModalVisible(false)
            }
        }
    }

    const handleDeleteAppointment = async (vendor_service_appointment_id, vendor) => {
        if (confirm('Are you sure to delete?') == true) {
            try {
                const response = await axios.post(
                    `${import.meta.env.VITE_API_URL}delete-appointment.php`,
                    {
                        vendor_service_appointment_id: vendor_service_appointment_id,
                    },
                )
                if (response.data.status === 'success') {
                    setShowMessage('Appointment deleted successfully!')
                    handleOpenAppointmentListModal(vendor)
                    setTimeout(() => setShowMessage(''), 3000)
                } else {
                    console.error('Error creating appointment:', response.data.message)
                }
            } catch (error) {
                console.error('Error creating appointment:', error)
            } finally {
                setAppointmentModalVisible(false)
            }
        }
    }

    const handleEditAppointment = (appointment) => {
        setFormData({
            vendorServiceAppointmentId: appointment.vendor_service_appointment_id,
            appointmentUserId: appointment.user_id,
            appointmentDetails: appointment.details,
            appointmentDate: appointment.appointment_date,
            appointmentStatus: appointment.status,
        })
        setAppointmentModalVisible(true)
        setEditMode(true)
    }

    const handleUpdateAppointment = async (vendor) => {
        if (validate()) {
            try {
                const response = await axios.post(
                    `${import.meta.env.VITE_API_URL}update-appointment.php`,
                    {
                        appointmentId: formData.vendorServiceAppointmentId,
                        formData,
                    },
                )
                if (response.data.status === 'success') {
                    handleOpenAppointmentListModal(vendor)
                    setShowMessage('Appointment updated successfully!')
                    setTimeout(() => setShowMessage(''), 3000)
                } else {
                    console.error('Error updating appointment:', response.data.message)
                }
            } catch (error) {
                console.error('Error updating appointment:', error)
            } finally {
                setAppointmentModalVisible(false)
            }
        }
    }

    const handleOpenAppointmentListModal = async (vendorService) => {
        setCurrentVendorService(vendorService)
        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}get-appointments.php`, {
                vendor_id: vendorId,
                closed: closed
            })
            setAppointments(response.data.appointments || [])
            setAppointmentListModalVisible(true)
        } catch (error) {
            console.error('Error loading appointments:', error)
        }
    }

    const handleOpenAppointmentModal = (vendorService) => {
        setCurrentVendorService(vendorService)
        setAppointmentModalVisible(true)
        setEditMode(false)
        formData.appointmentUserId = ''
        formData.appointmentDetails = ''
        formData.appointmentDate = ''
        formData.appointmentStatus = 'Pending'
    }

    return (
        <>
            {showMessage && <CAlert color="success">{showMessage}</CAlert>}

            {!vendorId ? (
                <>
                    <CButton color="info" className="btn-sm" onClick={() => setVisible(true)}>
                        <CIcon icon={cilListFilter} /> Patient wise Enquiries
                    </CButton>
                    <CModal className="modal-lg" visible={visible} onClose={() => setVisible(false)}>
                        <CModalHeader>
                            <h5 className="modal-title">Patient Wise Enquiries</h5>
                        </CModalHeader>
                        <PatientModal
                            closed={closed}
                            vendorId={vendorId}
                            userFilter={userFilter}
                            setUserFilter={setUserFilter}
                            users={users}
                            vendorFilter={vendorFilter}
                            setVendorFilter={setVendorFilter}
                            vendors={vendors}
                            handleFilterChange={handleFilterChange}
                            isInquiryLoading={isInquiryLoading}
                            inquiries={inquiries}
                            inquiryPage={inquiryPage}
                            handleOpenAppointmentModal={handleOpenAppointmentModal}
                            inquiryTotalPages={inquiryTotalPages}
                            currentVendorService={currentVendorService}
                            setInquiryPage={setInquiryPage}
                        />
                    </CModal>
                </>
            ) : (
                <>
                    <PatientModal
                        closed={closed}
                        vendorId={vendorId}
                        userFilter={userFilter}
                        setUserFilter={setUserFilter}
                        users={users}
                        vendorFilter={vendorFilter}
                        setVendorFilter={setVendorFilter}
                        vendors={vendors}
                        handleFilterChange={handleFilterChange}
                        isInquiryLoading={isInquiryLoading}
                        inquiries={inquiries}
                        inquiryPage={inquiryPage}
                        handleOpenAppointmentModal={handleOpenAppointmentModal}
                        inquiryTotalPages={inquiryTotalPages}
                        currentVendorService={currentVendorService}
                        handleDeleteAppointment={handleDeleteAppointment}
                        handleEditAppointment={handleEditAppointment}
                        setInquiryPage={setInquiryPage}
                    />

                    <CModal
                        backdrop="static"
                        visible={appointmentModalVisible}
                        onClose={() =>
                            editMode
                                ? handleUpdateAppointment(currentVendorService)
                                : setAppointmentModalVisible(false)
                        }
                    >
                        <CModalHeader>
                            <CModalTitle>{editMode ? 'Edit Appointment' : 'Create Appointment'}</CModalTitle>
                        </CModalHeader>
                        <CModalBody>
                            <CForm>
                                <div className={`form-group`}>
                                    <label className="form-label">Select User</label>
                                    <Select
                                        isClearable={true}
                                        className={`form-control ${errors.appointmentUserId ? 'is-invalid' : ''}`}
                                        name="appointmentUserId"
                                        invalid={!!errors.appointmentUserId}
                                        options={users.map(user => ({ value: user.user_id, label: `${user.firstName} ${user.lastName}` }))}
                                        value={
                                            users
                                                .map(user => ({ value: user.user_id, label: `${user.firstName} ${user.lastName}` }))
                                                .find(option => option.value === formData.appointmentUserId) || null
                                        }
                                        onChange={(selectedOption) =>
                                            handleChange({ name: "appointmentUserId", value: selectedOption ? selectedOption.value : "" })
                                        }
                                        disabled={editMode}
                                        placeholder="Please Select"
                                    />
                                </div>
                                <CFormTextarea
                                    label="Details"
                                    className="mb-3"
                                    name="appointmentDetails"
                                    value={formData.appointmentDetails || ''}
                                    invalid={!!errors.appointmentDetails}
                                    onChange={handleChange}
                                />
                                <CFormInput
                                    type="date"
                                    label="Appointment Date"
                                    className="mb-3"
                                    name="appointmentDate"
                                    value={formData.appointmentDate || ''}
                                    invalid={!!errors.appointmentDate}
                                    onChange={handleChange}
                                />
                                <CFormSelect
                                    label="Status"
                                    className="mb-3"
                                    name="appointmentStatus"
                                    value={formData.appointmentStatus || ''}
                                    onChange={handleChange}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Cancelled">Cancelled</option>
                                    {editMode && <option value="Close">Close</option>}
                                </CFormSelect>
                                <CButton
                                    color={editMode ? 'warning' : 'primary'}
                                    onClick={
                                        editMode
                                            ? () => handleUpdateAppointment(currentVendorService)
                                            : handleCreateAppointment
                                    }
                                >
                                    <CIcon icon={cilCalendarCheck} /> {editMode ? 'Update' : 'Save'} Appointment
                                </CButton>
                            </CForm>
                        </CModalBody>
                    </CModal>
                </>
            )}
        </>
    )
}

export default PatientEnquiries

function PatientModal({
    closed,
    vendorId,
    userFilter,
    setUserFilter,
    users,
    vendorFilter,
    setVendorFilter,
    vendors,
    handleFilterChange,
    isInquiryLoading,
    inquiries,
    inquiryPage,
    handleOpenAppointmentModal,
    inquiryTotalPages,
    handleDeleteAppointment,
    handleEditAppointment,
    currentVendorService, setInquiryPage
}) {
    return (
        <CModalBody>
            <div className="row">
                {!closed && vendorId && (
                    <div className="col-lg-2 col-12 mb-3">
                        <CButton
                            color="secondary"
                            className="btn-sm"
                            onClick={() => handleOpenAppointmentModal(currentVendorService)}
                        >
                            <CIcon icon={cilPlus} /> Create
                        </CButton>
                    </div>
                )}
                <div className="col-lg-4 col-12 mb-3">
                    <Select placeholder="Filter by User[All]"
                        isClearable={true}
                        options={users.map(user => ({ value: user.user_id, label: `${user.firstName} ${user.lastName}` }))}
                        value={userFilter}
                        onChange={(selected) => setUserFilter(selected)}>
                    </Select>
                </div>
                <div style={{ display: vendorId && 'none' }} className="col-lg-4 col-12 mb-3">
                    <Select placeholder="Filter by User[All]"
                        isClearable={true}
                        options={vendors.map(vendor => ({ value: vendor.vendor_id, label: `${vendor.vendorName}` }))}
                        value={vendorFilter}
                        onChange={(selected) => setVendorFilter(selected)}>
                    </Select>
                </div>
                <div className="col-lg-4 col-12 mb-3">
                    <CButton color="primary" size="sm" onClick={handleFilterChange}>
                        Apply Filters
                    </CButton>
                </div>
            </div>
            <div className="mb-4">
                <hr />
                <CTable className="responsiveTable " striped hover responsive>
                    <CTableHead>
                        <CTableRow>
                            <CTableHeaderCell>#</CTableHeaderCell>
                            <CTableHeaderCell>User</CTableHeaderCell>
                            <CTableHeaderCell>Vendor</CTableHeaderCell>
                            <CTableHeaderCell>Details</CTableHeaderCell>
                            <CTableHeaderCell>Date</CTableHeaderCell>
                            <CTableHeaderCell>Status</CTableHeaderCell>
                            {!closed && vendorId && (
                                <CTableHeaderCell>Action</CTableHeaderCell>
                            )}
                        </CTableRow>
                    </CTableHead>
                    <CTableBody>
                        {isInquiryLoading ? (
                            <tr className="d-flex justify-content-center">
                                <td>
                                    <CSpinner />
                                </td>
                            </tr>
                        ) : (
                            <>
                                {inquiries.length > 0 ? (
                                    inquiries.map((inquiry, index) => (
                                        <CTableRow key={inquiry.vendor_service_appointment_id}>
                                            <CTableDataCell data-label="#">{index + 1}</CTableDataCell>
                                            <CTableDataCell data-label="User">
                                                {inquiry.userFirstName} {inquiry.userLastName} [{inquiry.userMobile}]
                                            </CTableDataCell>
                                            <CTableDataCell data-label="Vendor">{inquiry.vendorName}</CTableDataCell>
                                            <CTableDataCell data-label="Details">{inquiry.details}</CTableDataCell>
                                            <CTableDataCell data-label="Date">
                                                {new Date(inquiry.appointment_date).toLocaleDateString()}
                                            </CTableDataCell>
                                            <CTableDataCell data-label="Status">{inquiry.status}</CTableDataCell>
                                            {!closed && vendorId && (
                                                <CTableDataCell data-label="Action">
                                                    <div className="btn-group">
                                                        <CButton
                                                            color="warning"
                                                            className="btn-sm"
                                                            onClick={() => handleEditAppointment(inquiry)}
                                                        >
                                                            <CIcon icon={cilPencil} /> Edit
                                                        </CButton>
                                                        <CButton
                                                            color="danger"
                                                            className="btn-sm"
                                                            onClick={() =>
                                                                handleDeleteAppointment(
                                                                    inquiry.vendor_service_appointment_id,
                                                                    currentVendorService,
                                                                )
                                                            }
                                                        >
                                                            <CIcon icon={cilTrash} /> Delete
                                                        </CButton>
                                                    </div>
                                                </CTableDataCell>
                                            )}
                                        </CTableRow>
                                    ))
                                ) : (
                                    <CTableRow>
                                        <CTableDataCell colSpan="6" className="text-center">
                                            No inquiries found!
                                        </CTableDataCell>
                                    </CTableRow>
                                )}
                            </>
                        )}
                    </CTableBody>
                </CTable>

                <div className="d-flex justify-content-between mt-3">
                    <CButton
                        color="primary"
                        className="btn-sm"
                        disabled={inquiryPage == 1}
                        onClick={() => setInquiryPage(parseInt(inquiryPage) - 1)}
                    >
                        Previous
                    </CButton>
                    <span>
                        Page {inquiryPage} of {inquiryTotalPages}
                    </span>
                    <CButton
                        color="primary"
                        className="btn-sm"
                        disabled={inquiryPage == inquiryTotalPages}
                        onClick={() => setInquiryPage(parseInt(inquiryPage) + 1)}
                    >
                        Next
                    </CButton>
                </div>
            </div>
        </CModalBody>
    )
}

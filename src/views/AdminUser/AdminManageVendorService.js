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
    CForm,
    CFormTextarea,
    CFormInput,
    CFormSelect,

} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
    cilCalendar,
    cilCalendarCheck,
    cilCog,
    cilLocationPin,
    cilMobile,
    cilPencil,
    cilPeople,
    cilPlus,
    cilSearch,
    cilTrash,
    cilWarning,
} from '@coreui/icons'
import VendorServiceFields from '../../layout/VendorServiceFields'
import PatientEnquiries from './PatientEnquiries'
import Cookies from 'js-cookie';
import Select from 'react-select'

const AdminManageVendorService = ({ type }) => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
    const [isLoading, setIsLoading] = useState(true)
    const [vendors, setVendors] = useState([])
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [modalVisible, setModalVisible] = useState(false)
    const [formMode, setFormMode] = useState('add')
    const [currentVendor, setCurrentVendor] = useState(null)
    const [showMessage, setShowMessage] = useState('')
    const [appointmentModalVisible, setAppointmentModalVisible] = useState(false)
    const [currentVendorService, setCurrentVendorService] = useState(null)
    const [errors, setErrors] = useState({})
    const [users, setUsers] = useState([])
    const [editMode, setEditMode] = useState(false)

    const [appointmentListModalVisible, setAppointmentListModalVisible] = useState(false)
    const [appointments, setAppointments] = useState([])

    const [talukaOptions, setTalukaOptions] = useState([]);
    const [districtOptions, setDistrictOptions] = useState([]);
    const [cityOptions, setCityOptions] = useState([]);

    const [selectedTaluka, setSelectedTaluka] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedCity, setSelectedCity] = useState(  !['admin'].includes(userInfo.userRole)? {
        "value": userInfo.extraDetails?.city,
        "label": userInfo.extraDetails?.city
    } : null);

    const [formData, setFormData] = useState({
        appointmentUserId: '',
        appointmentDetails: '',
        appointmentDate: '',
        appointmentStatus: '',
    })

    useEffect(() => {
        loadVendors(type, currentPage)
        loadUsers(type)
    }, [type, currentPage])

    const loadVendors = async (type, page) => {
        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}get-vendor-services.php`, {
                type,
                page,
                selectedTaluka,
                selectedDistrict,
                selectedCity,
                user_id: ['user', 'member'].includes(userInfo.userRole)
 ? userInfo.extraDetails.user_id : 'all',

            })
            setIsLoading(false)
            setVendors(response.data.vendors)
            setTotalPages(response.data.total_pages)
        } catch (error) {
            console.error('Error loading vendors:', error)
        }
    }

    const loadUsers = async (type) => {
        try {
            const response = await axios.get(`${import.meta.env.VITE_API_URL}get-users-list.php`, { params: { type: type }, })
            setUsers(response.data.users)
        } catch (error) {
            console.error('Error loading users:', error)
        }
    }

    useEffect(() => {
        const loadOptions = async () => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_API_URL}get-vendor-master-data.php`);
                const { taluka, district, city } = response.data;
                setTalukaOptions(taluka.map(item => ({ value: item, label: item.toUpperCase() })));
                setDistrictOptions(district.map(item => ({ value: item, label: item.toUpperCase() })));
                if (userInfo.userRole == "admin") {
                    setCityOptions(city.map(item => ({ value: item, label: item.toUpperCase() })));
                }
                else {
                    const filteredCities = city.filter(item => item === userInfo.extraDetails?.city);
                    setCityOptions(filteredCities.map(item => ({ value: item, label: item.toUpperCase() })));
                }
            } catch (error) {
                console.error('Error loading options:', error);
            }
        };

        loadOptions();
    }, []);


    const handleTalukaChange = (selected) => {
        setSelectedTaluka(selected);
    };

    const handleDistrictChange = (selected) => {
        setSelectedDistrict(selected);
    };

    const handleCityChange = (selected) => {
        setSelectedCity(selected);
    };

    const handleOpenAppointmentListModal = async (vendorService) => {
        setCurrentVendorService(vendorService)
        try {
            const response = await axios.post(`${import.meta.env.VITE_API_URL}get-appointments.php`, {
                vendor_id: vendorService.vendor_id,
                user_id: ['user', 'member'].includes(userInfo.userRole)
 ? userInfo.extraDetails.user_id : 'all',
            })
            setAppointments(response.data.appointments || [])
            setAppointmentListModalVisible(true)
        } catch (error) {
            console.error('Error loading appointments:', error)
        }
    }

    const handleSaveVendor = () => {
        setModalVisible(false)
        loadVendors(type, currentPage)
        setShowMessage(formMode === 'add' ? 'Added successfully!' : 'Updated successfully!')
        setTimeout(() => setShowMessage(''), 3000)
    }

    const handleOpenAppointmentModal = (vendorService) => {
        setCurrentVendorService(vendorService)
        setAppointmentModalVisible(true)
        setEditMode(false)
        formData.appointmentUserId = ['user', 'member'].includes(userInfo.userRole)
 ? userInfo.extraDetails.user_id : ''
        formData.appointmentDetails = ''
        formData.appointmentDate = ''
        formData.appointmentStatus = 'Pending'
    }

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

    const handleCreateAppointment = async () => {
        if (validate()) {
            try {
                const response = await axios.post(
                    `${import.meta.env.VITE_API_URL}create-appointment.php`,
                    {
                        vendor_id: currentVendorService.vendor_id,
                        formData,
                    },
                )
                if (response.data.status === 'success') {
                    setShowMessage('Appointment created successfully!')
                    formData.appointmentUserId = ['user', 'member'].includes(userInfo.userRole)
 ? userInfo.extraDetails.user_id : ''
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
                loadVendors(type)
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
                loadVendors(type)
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
        setAppointmentListModalVisible(false)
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
                loadVendors(type)
            }
        }
    }

    if (isLoading) {
        return (
            <div className="d-flex justify-content-center mb-4">
                <CSpinner />
            </div>
        )
    }
    return (
        <>
            {showMessage && <CAlert color="success">{showMessage}</CAlert>}
            {userInfo.userRole == 'admin' && (
                <div className="row">
                    <div className="col-lg-6 col-12 mb-3">
                        <PatientEnquiries type={type} />
                    </div>
                </div>
            )}
            <div className='col-md-12 card'>
                <div className='row card-body '>
                    <div className='col-md-3'>
                        <h6>Select Taluka</h6>
                        <Select
                            isClearable={true}
                            options={talukaOptions}
                            value={selectedTaluka}
                            onChange={handleTalukaChange}
                            placeholder="Select Taluka"
                        />
                    </div>
                    <div className='col-md-3'>
                        <h6>Select District</h6>
                        <Select
                            isClearable={true}
                            options={districtOptions}
                            value={selectedDistrict}
                            onChange={handleDistrictChange}
                            placeholder="Select District"
                        />
                    </div>
                    <div className={`col-md-3 ${ ['user', 'member'].includes(userInfo.userRole) && 'disabled'}`}>
                        <h6>Select City</h6>
                        <Select
                            isClearable={true}
                            options={cityOptions}
                            value={selectedCity}
                            onChange={handleCityChange}
                            placeholder="Select City"
                        />
                    </div>
                    <div className='col-md-3'>
                        <h6>&nbsp;</h6>
                        <button onClick={() => loadVendors(type, 1)} className='btn btn-secondary'><CIcon icon={cilSearch} /> Search</button>
                    </div>
                </div>
            </div>
            {vendors.length > 0 ? (
                <>
                    <div className='row mb-3'>
                        <div className="table-responsive-lg">
                            <table className="table align-middle responsiveTable table-hover mb-0 border">
                                <thead className="text-nowrap">
                                    <tr>
                                        <th className='bg-body-tertiary text-center'><CIcon icon={cilPeople} /></th>
                                        <th className='bg-body-tertiary'>Name</th>
                                        <th className='bg-body-tertiary'><CIcon icon={cilLocationPin} /> Address</th>
                                        {userInfo.userRole != 'vendor' && (
                                            <th className='bg-body-tertiary text-center'><CIcon icon={cilCalendar} /> Appointments</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {vendors.map((vendor, index) => (
                                        <tr key={index}>
                                            <td data-label="SR" className="text-center"><div className='avatar avatar-md'>{index + 1}</div></td>

                                            <td data-label="Vendor">
                                                <div><b>{vendor.vendorFirmName}</b> | {vendor.vendorName}</div>
                                                <div className="small text-body-secondary">
                                                    <CIcon icon={cilMobile} /> {vendor.mobileNumber}
                                                </div>
                                            </td>

                                            <td data-label="Address" className="small addressText">
                                                {vendor.addressLine1}, <br />{vendor.addressLine2},
                                                <br />
                                                {vendor.taluka}, {vendor.district}, {vendor.city},
                                                <br />
                                                {vendor.state}, {vendor.pinCode}
                                            </td>
                                            {userInfo.userRole != 'vendor' && (

                                                <td data-label="Appointments" className="text-center">
                                                    <div className="btn-group">
                                                        {['admin', 'user', 'member'].includes(userInfo.userRole) && (
                                                            <CButton
                                                                color="secondary"
                                                                className="btn-sm"
                                                                onClick={() => handleOpenAppointmentModal(vendor)}
                                                            >
                                                                <CIcon icon={cilPlus} /> Create
                                                            </CButton>
                                                        )}

                                                        <CButton
                                                            color="info"
                                                            className="btn-sm"
                                                            onClick={() => handleOpenAppointmentListModal(vendor)}
                                                        >
                                                            <CIcon icon={cilCog} /> Manage <b>({vendor.appointmentCount})</b> Appointments
                                                        </CButton>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                        </div>
                    </div>

                    <div className="d-flex justify-content-between">
                        <CButton
                            color="primary"
                            className="btn-sm"
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(currentPage - 1)}
                        >
                            Previous
                        </CButton>
                        <span>
                            Page {currentPage} of {totalPages}
                        </span>
                        <CButton
                            color="primary"
                            className="btn-sm"
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(currentPage + 1)}
                        >
                            Next
                        </CButton>
                    </div>
                </>
            ) : (
                <div className="alert alert-warning show">
                    <CIcon icon={cilWarning} /> No Data Found!
                </div>
            )}
            <CModal
                className="modal-lg"
                backdrop="static"
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
            >
                <CModalHeader>
                    <CModalTitle>{formMode === 'add' ? 'Add ' + type : 'Edit ' + type}</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    <VendorServiceFields type={type} initialData={currentVendor} onSave={handleSaveVendor} />
                </CModalBody>
            </CModal>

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
                        {userInfo.userRole == 'admin' ? (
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
                        ) : (
                            <input type="hidden" name="appointmentUserId" value={userInfo.extraDetails.user_id}
                            />
                        )}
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
                            {!['user', 'member'].includes(userInfo.userRole) && (
                                <>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </>
                            )}
                            {editMode && (<option value="Close">Close</option>)}
                        </CFormSelect>
                        <CButton
                            color={editMode ? 'warning' : 'primary'}
                            onClick={
                                editMode ? () => handleUpdateAppointment(currentVendorService) : handleCreateAppointment
                            }
                        >
                            <CIcon icon={cilCalendarCheck} /> {editMode ? 'Update' : 'Save'} Appointment
                        </CButton>
                    </CForm>
                </CModalBody>
            </CModal>

            <CModal
                className="modal-lg"
                visible={appointmentListModalVisible}
                onClose={() => setAppointmentListModalVisible(false)}
            >
                <CModalHeader>
                    <CModalTitle>Appointments for {currentVendorService?.vendorType}</CModalTitle>
                </CModalHeader>
                <CModalBody>
                    {appointments.length > 0 ? (
                        <div className="table-responsive-lg">
                            <table className="table align-middle responsiveTable table-hover mb-0 border">
                                <thead className="text-nowrap">
                                    <tr>
                                        <th className='bg-body-tertiary text-center'>#</th>
                                        <th className='bg-body-tertiary'>User</th>
                                        <th className='bg-body-tertiary'>Details</th>
                                        <th className='bg-body-tertiary'>Date</th>
                                        <th className='bg-body-tertiary'>Status</th>
                                        {userInfo.userRole == 'admin' && (
                                            <th className='bg-body-tertiary'>Action</th>
                                        )}
                                    </tr>
                                </thead>
                                <tbody>
                                    {appointments.map((appointment, index) => (
                                        <tr key={appointment.vendor_service_appointment_id}>
                                            <td data-label="#">{index + 1}</td>
                                            <td data-label="User">
                                                {appointment.firstName +
                                                    ' ' +
                                                    appointment.lastName +
                                                    ' [' +
                                                    appointment.mobileNumber +
                                                    ']'}
                                            </td>
                                            <td data-label="Details">{appointment.details}</td>
                                            <td data-label="Date">{appointment.appointment_date}</td>
                                            <td data-label="Status">{appointment.status}</td>
                                            {userInfo.userRole == 'admin' && (
                                                <td data-label="Action">
                                                    <div className="btn-group">
                                                        <CButton
                                                            color="warning"
                                                            className="btn-sm"
                                                            onClick={() => handleEditAppointment(appointment)}
                                                        >
                                                            <CIcon icon={cilPencil} /> Edit
                                                        </CButton>
                                                        <CButton
                                                            color="danger"
                                                            className="btn-sm"
                                                            onClick={() =>
                                                                handleDeleteAppointment(
                                                                    appointment.vendor_service_appointment_id,
                                                                    currentVendorService,
                                                                )
                                                            }
                                                        >
                                                            <CIcon icon={cilTrash} /> Delete
                                                        </CButton>
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <CAlert color="warning">No appointments found!</CAlert>
                    )}
                </CModalBody>
            </CModal>
        </>
    )
}

export default AdminManageVendorService

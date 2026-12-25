import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import './VendorDashboard.css'

// Add responsive styles
const responsiveStyles = `
    @media (max-width: 1024px) {
        .vendor-profile-card { margin-bottom: 15px; }
        .profile-header { padding: 25px; }
    }

    @media (max-width: 768px) {
        .vendor-profile-card { margin-bottom: 15px; border-radius: 12px; }
        .profile-header { 
            padding: 20px; 
            flex-direction: column !important;
            align-items: flex-start !important;
            gap: 15px !important;
        }
        .profile-content { gap: 15px; }
        .vendor-logo { width: 80px; height: 80px; font-size: 2.5rem; }
        .profile-body { 
            padding: 15px 20px;
            grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)) !important;
        }
        .stats-grid { 
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 12px;
        }
        .stat-card { padding: 15px; }
        .appointments-section { padding: 15px; }
        .section-header { gap: 10px; flex-wrap: wrap; }
        .section-title { font-size: 1rem; }
        .filter-tabs { gap: 6px; }
        .filter-tab { padding: 5px 12px; font-size: 0.75rem; }
        .appointments-table { font-size: 0.85rem; }
        .appointments-table th { padding: 8px; font-size: 0.75rem; }
        .appointments-table td { padding: 8px; font-size: 0.8rem; }
        .modal-content { max-width: 95% !important; }
        .modal-header { padding: 20px 25px; }
        .modal-title { font-size: 1.1rem; }
        .modal-body { padding: 20px; }
        .form-grid { grid-template-columns: repeat(2, 1fr) !important; }
        .detail-grid { grid-template-columns: 1fr !important; }
    }

    @media (max-width: 576px) {
        body { margin: 0; padding: 0; }
        .vendor-profile-card { margin-bottom: 10px; padding: 0; border-radius: 10px; }
        .profile-header { 
            padding: 15px; 
            flex-direction: column !important;
            align-items: center !important;
            text-align: center;
        }
        .profile-content { 
            flex-direction: column;
            align-items: center;
            width: 100%;
            gap: 10px;
        }
        .vendor-logo { width: 70px; height: 70px; font-size: 2rem; }
        .vendor-info { text-align: center; }
        .vendor-info h1 { font-size: 1.3rem; margin-bottom: 3px; }
        .vendor-info p { font-size: 0.85rem; }
        .vendor-badges { justify-content: center; gap: 6px; margin-top: 8px; }
        .badge { padding: 4px 10px; font-size: 0.75rem; }
        .edit-profile-btn { padding: 8px 16px; font-size: 0.85rem; width: 100%; }
        .profile-body { 
            padding: 12px 15px;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 8px;
        }
        .stats-grid { 
            grid-template-columns: 1fr !important;
            gap: 10px;
        }
        .stat-card { padding: 12px; }
        .stat-icon { width: 40px; height: 40px; font-size: 1.2rem; }
        .stat-title { font-size: 0.75rem; }
        .stat-value { font-size: 1.5rem; }
        .appointments-section { 
            padding: 12px; 
            margin-bottom: 80px;
            border-radius: 10px;
        }
        .section-header { 
            margin-bottom: 10px; 
            gap: 8px;
            flex-direction: column;
        }
        .section-title { font-size: 0.95rem; }
        .filter-tabs { gap: 4px; }
        .filter-tab { 
            padding: 4px 10px; 
            font-size: 0.7rem;
            border-radius: 14px;
        }
        .search-input { padding: 8px 12px 8px 35px; font-size: 0.85rem; }
        .appointments-table { 
            font-size: 0.75rem;
            min-width: 100% !important;
        }
        .appointments-table th { 
            padding: 6px; 
            font-size: 0.65rem;
            font-weight: 600;
        }
        .appointments-table td { 
            padding: 6px; 
            font-size: 0.7rem;
        }
        .patient-info { gap: 8px; flex-direction: column; }
        .patient-avatar { width: 35px; height: 35px; font-size: 0.75rem; }
        .action-btn { 
            padding: 4px 10px; 
            font-size: 0.7rem;
            border-radius: 4px;
        }
        .modal-overlay { 
            padding: 10px;
        }
        .modal-content { 
            max-width: 98% !important;
            max-height: 95vh !important;
            border-radius: 10px;
        }
        .modal-header { 
            padding: 15px 20px; 
            gap: 10px;
        }
        .modal-title { font-size: 1rem; }
        .modal-close { width: 28px; height: 28px; font-size: 1.2rem; }
        .modal-body { 
            padding: 15px;
            overflow-y: auto;
        }
        .patient-header { 
            gap: 10px;
            padding: 10px;
            flex-direction: column;
            align-items: flex-start;
        }
        .patient-avatar-large { 
            width: 60px; 
            height: 60px; 
            font-size: 1.5rem;
        }
        .detail-section { margin-bottom: 15px; }
        .section-heading { font-size: 0.9rem; gap: 5px; }
        .detail-grid { 
            grid-template-columns: 1fr !important; 
            gap: 8px;
        }
        .detail-item { 
            padding: 10px;
            border-left: 3px solid #7dd3c0;
        }
        .detail-label { font-size: 0.75rem; margin-bottom: 3px; }
        .detail-value { font-size: 0.85rem; }
        .modal-actions { 
            gap: 6px; 
            margin-top: 12px; 
            padding-top: 10px;
            flex-direction: column;
        }
        .modal-btn { 
            min-width: auto !important;
            padding: 8px 12px;
            font-size: 0.8rem;
        }
        .form-grid { 
            grid-template-columns: 1fr !important;
            gap: 8px;
        }
        .form-group { margin-bottom: 8px; }
        .label { font-size: 0.75rem; margin-bottom: 4px; }
        .form-input { padding: 8px; font-size: 0.85rem; }
    }

    @media (max-width: 480px) {
        .vendor-profile-card { margin-bottom: 8px; }
        .profile-header { padding: 12px; }
        .vendor-logo { width: 60px; height: 60px; font-size: 1.8rem; }
        .profile-body { 
            grid-template-columns: 1fr !important;
            padding: 10px;
        }
        .stats-grid { gap: 8px; }
        .stat-card { padding: 10px; }
        .appointments-section { 
            padding: 10px; 
            margin-bottom: 75px;
        }
        .appointments-table th { padding: 4px; font-size: 0.6rem; }
        .appointments-table td { padding: 4px; font-size: 0.65rem; }
    }
`

// Inject styles
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement('style')
    styleSheet.textContent = responsiveStyles
    document.head.appendChild(styleSheet)
}

export default function VendorDashboard() {
    const [enquiriesCounts, setEnquiriesCounts] = useState({ total: 0, today: 0 })
    const [appointments, setAppointments] = useState([])
    const [filteredAppointments, setFilteredAppointments] = useState([])
    const [activeFilter, setActiveFilter] = useState('All')
    const [modalOpen, setModalOpen] = useState(false)
    const [selectedAppointment, setSelectedAppointment] = useState(null)
    const [searchQuery, setSearchQuery] = useState('')
    const [editingProfile, setEditingProfile] = useState(false)
    const [loading, setLoading] = useState(true)
    const [isRescheduleFormOpen, setIsRescheduleFormOpen] = useState(false)
    const [rescheduleForm, setRescheduleForm] = useState({
        appointmentDate: '',
        appointmentTime: '',
        reason: ''
    })
    const [rescheduleError, setRescheduleError] = useState('')
    const [isCancelFormOpen, setIsCancelFormOpen] = useState(false)
    const [cancelForm, setCancelForm] = useState({
        reason: ''
    })
    const [cancelError, setCancelError] = useState('')
    const [profileData, setProfileData] = useState({
        aarogyadootVendorId: '',
        vendorName: '',
        generatePin: '',
        vendorType: '',
        mobileNumber: '',
        addressLine1: '',
        addressLine2: '',
        taluka: '',
        district: '',
        pinCode: '',
        city: '',
        state: '',
        openingTime: '',
        closingTime: '',
        discount: '',
        vendorFirmName: ''
    })

    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}')

    useEffect(() => {
        console.log('VendorDashboard mounted, userInfo:', userInfo)
        console.log('localStorage content:', localStorage.getItem("userInfo"))
        if (userInfo?.extraDetails?.vendor_id) {
            console.log('Vendor ID found:', userInfo.extraDetails.vendor_id)
            fetchVendorProfile()
            fetchEnquiriesCounts()
            fetchAppointments()
        } else {
            console.log('No vendor ID found. extraDetails:', userInfo?.extraDetails)
            console.log('Full userInfo:', userInfo)
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        filterAppointments()
    }, [activeFilter, searchQuery, appointments])

    const extractTimeFromDetails = (details = '') => {
        const match = String(details).match(/Time:\s*([^|]+)/i)
        return match ? match[1].trim() : 'Not provided'
    }

    const isSameLocalDate = (dateValue) => {
        if (!dateValue) return false

        const candidate = new Date(dateValue)
        if (Number.isNaN(candidate.getTime())) return false

        const today = new Date()
        return (
            candidate.getFullYear() === today.getFullYear() &&
            candidate.getMonth() === today.getMonth() &&
            candidate.getDate() === today.getDate()
        )
    }

    const fetchVendorProfile = () => {
        const vendorId = userInfo?.extraDetails?.vendor_id
        if (!vendorId) {
            console.log('No vendor ID found in userInfo')
            setLoading(false)
            return
        }

        console.log('Fetching vendor profile for ID:', vendorId)
        
        // Try direct database query first
        axios
            .get(`${import.meta.env.VITE_API_URL}get-vendors.php`, {
                params: { searchString: vendorId }
            })
            .then((response) => {
                console.log('Full API Response:', response.data)
                
                let vendorData = null
                
                // Handle different response structures
                if (response.data.vendors && Array.isArray(response.data.vendors) && response.data.vendors.length > 0) {
                    vendorData =
                        response.data.vendors.find((vendor) => String(vendor.vendor_id) === String(vendorId)) ||
                        response.data.vendors[0]
                    console.log('Found vendor in vendors array:', vendorData)
                } else if (Array.isArray(response.data) && response.data.length > 0) {
                    vendorData =
                        response.data.find((vendor) => String(vendor.vendor_id) === String(vendorId)) ||
                        response.data[0]
                    console.log('Found vendor in direct array:', vendorData)
                } else if (response.data && typeof response.data === 'object') {
                    vendorData = response.data
                    console.log('Using single object response:', vendorData)
                }
                
                if (vendorData) {
                    console.log('Vendor record from API:', vendorData)
                    setProfileData({
                        aarogyadootVendorId: vendorData.aarogyadootVendorId || '',
                        vendorName: vendorData.vendorName || vendorData.name || 'Not Set',
                        generatePin: vendorData.generatePin || vendorData.pin || '',
                        vendorType: vendorData.vendorType || vendorData.type || 'Not Set',
                        mobileNumber: vendorData.mobileNumber || vendorData.mobile || vendorData.phone || 'Not Set',
                        addressLine1: vendorData.addressLine1 || vendorData.address1 || 'Not Set',
                        addressLine2: vendorData.addressLine2 || vendorData.address2 || '',
                        taluka: vendorData.taluka || '',
                        district: vendorData.district || '',
                        pinCode: vendorData.pinCode || vendorData.zipcode || '',
                        city: vendorData.city || 'Not Set',
                        state: vendorData.state || 'Not Set',
                        openingTime: vendorData.openingTime || vendorData.open_time || '',
                        closingTime: vendorData.closingTime || vendorData.close_time || '',
                        discount: vendorData.discount || '0',
                        vendorFirmName: vendorData.vendorFirmName || vendorData.firmName || vendorData.firm_name || 'Not Set'
                    })
                } else {
                    console.log('No vendor data found in any response structure')
                }
            })
            .catch((error) => {
                console.error('Error fetching vendor profile:', error)
                console.error('API URL:', `${import.meta.env.VITE_API_URL}get-vendors.php?searchString=${vendorId}`)
                if (error.response) {
                    console.error('Error response:', error.response.data)
                }
            })
            .finally(() => setLoading(false))
    }

    const fetchEnquiriesCounts = () => {
        const vendorId = userInfo?.extraDetails?.vendor_id
        if (!vendorId) return

        axios
            .get(`${import.meta.env.VITE_API_URL}vendor/dashboard-counts.php?vendorId=${vendorId}`)
            .then((response) => {
                setEnquiriesCounts(response.data.enquiry || { total: 0, today: 0 })
            })
            .catch((error) => console.error('Error fetching enquiry counts:', error))
    }

    const fetchAppointments = () => {
        const vendorId = userInfo?.extraDetails?.vendor_id
        if (!vendorId) return

        axios
            .post(`${import.meta.env.VITE_API_URL}get-appointments.php`, {
                vendor_id: vendorId
            })
            .then((response) => {
                const rawAppointments = Array.isArray(response.data?.appointments)
                    ? response.data.appointments
                    : Array.isArray(response.data)
                        ? response.data
                        : []

                const appointmentsData = rawAppointments.map((apt) => {
                    const patientName = apt.firstName && apt.lastName ? `${apt.firstName} ${apt.lastName}` : 'Unknown'
                    return {
                        appointmentId: apt.vendor_service_appointment_id || apt.id,
                        patientName: patientName,
                        patientPhone: apt.mobileNumber || 'N/A',
                        appointmentDateRaw: apt.appointment_date || '',
                        date: apt.appointment_date ? new Date(apt.appointment_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A',
                        time: extractTimeFromDetails(apt.details),
                        serviceType: apt.vendorType || apt.service_name || 'General',
                        status: apt.status || 'Pending',
                        details: apt.details || '',
                        vendorName: apt.vendorFirmName || apt.vendorName || '',
                        fees: apt.charges || 'N/A',
                        paymentStatus: apt.payment_status || 'Pending',
                        avatarBg: ['#e0e7ff', '#fce7f3', '#fef3c7', '#dcfce7'][Math.floor(Math.random() * 4)],
                        avatarColor: ['#4f46e5', '#be185d', '#b45309', '#15803d'][Math.floor(Math.random() * 4)]
                    }
                })
                setAppointments(appointmentsData)
            })
            .catch((error) => console.error('Error fetching appointments:', error))
    }

    const filterAppointments = () => {
        let filtered = appointments

        if (activeFilter !== 'All') {
            filtered = filtered.filter(apt => apt.status === activeFilter)
        }

        if (searchQuery) {
            filtered = filtered.filter(apt =>
                apt.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                String(apt.appointmentId || '').toLowerCase().includes(searchQuery.toLowerCase())
            )
        }

        setFilteredAppointments(filtered)
    }

    const handleViewAppointment = (appointment) => {
        setSelectedAppointment(appointment)
        setModalOpen(true)
    }

    const closeModal = () => {
        setModalOpen(false)
        setSelectedAppointment(null)
        setIsRescheduleFormOpen(false)
        setRescheduleForm({
            appointmentDate: '',
            appointmentTime: '',
            reason: ''
        })
        setRescheduleError('')
        setIsCancelFormOpen(false)
        setCancelForm({
            reason: ''
        })
        setCancelError('')
    }

    const handleApproveAppointment = (appointmentId) => {
        if (window.confirm('Approve this appointment?')) {
            axios
                .post(`${import.meta.env.VITE_API_URL}update-appointment.php`, {
                    appointmentId,
                    status: 'Confirmed'
                })
                .then(() => {
                    alert(`Appointment ${appointmentId} has been approved!`)
                    fetchAppointments()
                    closeModal()
                })
                .catch((error) => console.error('Error approving appointment:', error))
        }
    }

    const handleCompleteAppointment = (appointmentId) => {
        if (window.confirm('Mark this appointment as completed?')) {
            axios
                .post(`${import.meta.env.VITE_API_URL}update-appointment.php`, {
                    appointmentId,
                    status: 'Completed'
                })
                .then(() => {
                    alert(`Appointment ${appointmentId} has been marked as completed!`)
                    fetchAppointments()
                    closeModal()
                })
                .catch((error) => console.error('Error completing appointment:', error))
        }
    }

    const openRescheduleForm = () => {
        if (!selectedAppointment) return

        setRescheduleError('')
        setIsCancelFormOpen(false)
        setCancelError('')
        setRescheduleForm({
            appointmentDate: selectedAppointment.appointmentDateRaw || '',
            appointmentTime: '',
            reason: ''
        })
        setIsRescheduleFormOpen(true)
    }

    const openCancelForm = () => {
        if (!selectedAppointment) return

        setCancelError('')
        setIsRescheduleFormOpen(false)
        setRescheduleError('')
        setCancelForm({
            reason: ''
        })
        setIsCancelFormOpen(true)
    }

    const handleRescheduleFieldChange = (event) => {
        const { name, value } = event.target
        setRescheduleForm((prev) => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmitReschedule = () => {
        const { appointmentDate, appointmentTime, reason } = rescheduleForm

        if (!appointmentDate || !appointmentTime || !reason.trim()) {
            setRescheduleError('Please enter date, time, and reason for rescheduling.')
            return
        }

        const selectedDateTime = new Date(`${appointmentDate}T${appointmentTime}:00`)
        if (Number.isNaN(selectedDateTime.getTime())) {
            setRescheduleError('Please enter a valid date and time.')
            return
        }

        const now = new Date()
        if (selectedDateTime <= now) {
            setRescheduleError('Reschedule date and time must be in the future.')
            return
        }

        axios
            .post(`${import.meta.env.VITE_API_URL}update-appointment.php`, {
                appointmentId: selectedAppointment.appointmentId,
                status: selectedAppointment.status,
                date: appointmentDate,
                time: appointmentTime,
                rescheduleReason: reason.trim()
            })
            .then(() => {
                alert(`Appointment ${selectedAppointment.appointmentId} has been rescheduled.`)
                fetchAppointments()
                closeModal()
            })
            .catch((error) => {
                console.error('Error rescheduling appointment:', error)
                setRescheduleError(
                    error.response?.data?.message || 'Failed to reschedule appointment. Please try again.',
                )
            })
    }

    const handleCancelFieldChange = (event) => {
        const { value } = event.target
        setCancelForm({
            reason: value
        })
    }

    const handleSubmitCancel = () => {
        if (!selectedAppointment) return

        const reason = cancelForm.reason.trim()
        if (!reason) {
            setCancelError('Cancellation reason is mandatory.')
            return
        }

        axios
            .post(`${import.meta.env.VITE_API_URL}update-appointment.php`, {
                appointmentId: selectedAppointment.appointmentId,
                status: 'Cancelled',
                cancellationReason: reason
            })
            .then(() => {
                alert(`Appointment ${selectedAppointment.appointmentId} has been cancelled.`)
                fetchAppointments()
                closeModal()
            })
            .catch((error) => {
                console.error('Error cancelling appointment:', error)
                setCancelError(
                    error.response?.data?.message || 'Failed to cancel appointment. Please try again.'
                )
            })
    }

    const handleSaveProfile = () => {
        const vendorId = userInfo?.extraDetails?.vendor_id
        if (!vendorId) {
            alert('Vendor ID not found')
            return
        }

        axios
            .post(`${import.meta.env.VITE_API_URL}edit-vendor.php`, {
                vendor_id: vendorId,
                ...profileData
            })
            .then((response) => {
                if (response.data.status === 'success') {
                    alert('Profile updated successfully!')
                    const updatedUserInfo = {
                        ...userInfo,
                        extraDetails: response.data.extraDetails
                    }
                    localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo))
                    setEditingProfile(false)
                    fetchVendorProfile()
                } else {
                    alert(response.data.message || 'Error updating profile')
                }
            })
            .catch((error) => {
                console.error('Error updating profile:', error)
                alert('Error updating profile. Please try again.')
            })
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '400px' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '10px' }}>⏳</div>
                    <p>Loading dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div style={{ width: '100%' }}>
            {/* Vendor Profile Card */}
            <div className="vendor-profile-card" style={styles.vendorProfileCard}>
                <div className="profile-header" style={styles.profileHeader}>
                    <div className="profile-content" style={styles.profileContent}>
                        <div className="vendor-logo" style={styles.vendorLogo}>🏥</div>
                        <div className="vendor-info" style={styles.vendorInfo}>
                            <h1 style={{ color: 'white', fontSize: '2rem', marginBottom: '5px' }}>
                                {profileData.vendorName && profileData.vendorName.trim() ? profileData.vendorName : 'Healthcare Provider'}
                            </h1>
                            <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '0.95rem', marginBottom: '8px', fontStyle: 'italic' }}>
                                {profileData.vendorFirmName && profileData.vendorFirmName.trim() ? profileData.vendorFirmName : 'Business Name'}
                            </p>
                            <p style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.95rem', marginBottom: '5px' }}>
                                📍 {(profileData.addressLine1 && profileData.addressLine1.trim()) ? profileData.addressLine1 : (profileData.city && profileData.city.trim()) ? profileData.city : 'Address not available'} {profileData.state && profileData.state.trim() ? `, ${profileData.state}` : ''}
                            </p>
                            <p style={{ color: 'rgba(255, 255, 255, 0.9)', fontSize: '0.95rem', marginBottom: '8px' }}>
                                📞 {profileData.mobileNumber && profileData.mobileNumber.trim() ? profileData.mobileNumber : 'N/A'} | 🏢 {profileData.vendorType && profileData.vendorType.trim() ? profileData.vendorType : 'Healthcare'}
                            </p>
                            <p style={{ color: 'rgba(255, 255, 255, 0.95)', fontSize: '0.95rem', marginBottom: '10px', fontWeight: '700' }}>
                                Vendor ID: {profileData.aarogyadootVendorId || `ADV${String(userInfo?.extraDetails?.vendor_id || '').padStart(4, '0')}`}
                            </p>
                            <div style={styles.vendorBadges}>
                                <span className="badge" style={styles.badge}>✓ Verified Vendor</span>
                                <span className="badge" style={styles.badge}>⭐ Active</span>
                                <span className="badge" style={styles.badge}>🏆 Trusted</span>
                            </div>
                        </div>
                    </div>
                    <button
                        className="edit-profile-btn"
                        style={styles.editProfileBtn}
                        onClick={() => setEditingProfile(true)}
                    >
                        ✏️ Edit Profile
                    </button>
                </div>
                <div className="profile-body" style={styles.profileBody}>
                    <div style={styles.profileStat}>
                        <div style={styles.profileStatValue}>4.8</div>
                        <div style={styles.profileStatLabel}>Rating</div>
                    </div>
                    <div style={styles.profileStat}>
                        <div style={styles.profileStatValue}>{enquiriesCounts.total}</div>
                        <div style={styles.profileStatLabel}>Total Enquiries</div>
                    </div>
                    <div style={styles.profileStat}>
                        <div style={styles.profileStatValue}>{appointments.length}</div>
                        <div style={styles.profileStatLabel}>Appointments</div>
                    </div>
                    <div style={styles.profileStat}>
                        <div style={styles.profileStatValue}>{profileData.openingTime ? profileData.openingTime.substring(0, 5) : '09:00'}</div>
                        <div style={styles.profileStatLabel}>Opening Time</div>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="stats-grid" style={styles.statsGrid}>
                <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                            <div className="stat-icon" style={{ ...styles.statIcon, background: '#dbeafe', color: '#1e40af' }}>📅</div>
                            <div style={styles.statInfo}>
                                <div className="stat-title" style={styles.statTitle}>Today's Appointments</div>
                                <div className="stat-value" style={styles.statValue}>
                                    {appointments.filter(a => isSameLocalDate(a.appointmentDateRaw)).length}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style={{ ...styles.statChange, color: '#15803d' }}>↑ On track</div>
                </div>

                <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                            <div style={{ ...styles.statIcon, background: '#fef3c7', color: '#b45309' }}>⏳</div>
                            <div style={styles.statInfo}>
                                <div style={styles.statTitle}>Pending Approvals</div>
                                <div style={styles.statValue}>
                                    {appointments.filter(a => a.status === 'Pending').length}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style={{ ...styles.statChange, color: '#b91c1c' }}>⏲️ Awaiting action</div>
                </div>

                <div style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                            <div style={{ ...styles.statIcon, background: '#dcfce7', color: '#15803d' }}>✓</div>
                            <div style={styles.statInfo}>
                                <div style={styles.statTitle}>Completed Today</div>
                                <div style={styles.statValue}>
                                    {appointments.filter(a => a.status === 'Completed').length}
                                </div>
                            </div>
                        </div>
                    </div>
                    <div style={{ ...styles.statChange, color: '#15803d' }}>↑ Excellent</div>
                </div>

                <div className="stat-card" style={styles.statCard}>
                    <div style={styles.statHeader}>
                        <div style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                            <div className="stat-icon" style={{ ...styles.statIcon, background: '#e0e7ff', color: '#4f46e5' }}>💰</div>
                            <div style={styles.statInfo}>
                                <div className="stat-title" style={styles.statTitle}>Enquiries</div>
                                <div className="stat-value" style={styles.statValue}>{enquiriesCounts.total}</div>
                            </div>
                        </div>
                    </div>
                    <div style={{ ...styles.statChange, color: '#15803d' }}>
                        <Link to="/manage-enquiries" style={{ color: 'inherit', textDecoration: 'none' }}>
                            Today: {enquiriesCounts.today} →
                        </Link>
                    </div>
                </div>
            </div>

            {/* Appointments Section */}
            <div className="appointments-section" style={styles.appointmentsSection}>
                <div className="section-header" style={styles.sectionHeader}>
                    <h2 className="section-title" style={styles.sectionTitle}>Patient Appointments</h2>
                    <div className="filter-tabs" style={styles.filterTabs}>
                        {['All', 'Pending', 'Confirmed', 'Completed'].map(filter => (
                            <button
                                key={filter}
                                className="filter-tab"
                                style={{
                                    ...styles.filterTab,
                                    ...(activeFilter === filter ? styles.filterTabActive : {})
                                }}
                                onClick={() => setActiveFilter(filter)}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>
                <div style={styles.searchBarContainer}>
                    <span style={styles.searchIcon}>🔍</span>
                    <input
                        type="text"
                        placeholder="Search patients, appointments..."
                        className="search-input"
                        style={styles.searchInput}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div style={styles.tableContainer}>
                    <table className="appointments-table" style={styles.appointmentsTable}>
                        <thead>
                            <tr>
                                <th style={styles.th}>Patient</th>
                                <th style={styles.th}>Appointment ID</th>
                                <th style={styles.th}>Date & Time</th>
                                <th style={styles.th}>Service Type</th>
                                <th style={styles.th}>Status</th>
                                <th style={styles.th}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAppointments.length > 0 ? (
                                filteredAppointments.map((apt) => (
                                    <tr key={apt.appointmentId} style={styles.tr}>
                                        <td style={styles.td}>
                                            <div className="patient-info" style={styles.patientInfo}>
                                                <div style={{
                                                    ...styles.patientAvatar,
                                                    background: apt.avatarBg || '#e0e7ff',
                                                    color: apt.avatarColor || '#4f46e5'
                                                }} className="patient-avatar">
                                                    {apt.patientName?.substring(0, 2).toUpperCase() || 'N/A'}
                                                </div>
                                                <div>
                                                    <div style={{ fontWeight: 600 }}>{apt.patientName || 'Unknown'}</div>
                                                    <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                        {apt.patientPhone || 'N/A'}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style={styles.td}>{apt.appointmentId || '#N/A'}</td>
                                        <td style={styles.td}>
                                            <div>{apt.date || 'N/A'}</div>
                                            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                                {apt.time || 'N/A'}
                                            </div>
                                        </td>
                                        <td style={styles.td}>{apt.serviceType || 'N/A'}</td>
                                        <td style={styles.td}>
                                            <span style={{
                                                ...styles.statusBadge,
                                                ...(apt.status === 'Confirmed' ? styles.statusConfirmed :
                                                    apt.status === 'Pending' ? styles.statusPending :
                                                        styles.statusCompleted)
                                            }}>
                                                {apt.status || 'Unknown'}
                                            </span>
                                        </td>
                                        <td style={styles.td}>
                                            <button
                                                style={styles.actionBtn}
                                                onClick={() => handleViewAppointment(apt)}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                                        No appointments found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Appointment Modal */}
            {modalOpen && selectedAppointment && (
                <div className="modal-overlay" style={styles.modalOverlay} onClick={closeModal}>
                    <div className="modal-content" style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header" style={styles.modalHeader}>
                            <h2 className="modal-title" style={styles.modalTitle}>Appointment Details</h2>
                            <button className="modal-close" style={styles.modalClose} onClick={closeModal}>×</button>
                        </div>
                        <div className="modal-body" style={styles.modalBody}>
                            <div style={styles.patientHeader}>
                                <div style={{
                                    ...styles.patientAvatarLarge,
                                    background: selectedAppointment.avatarBg || '#e0e7ff',
                                    color: selectedAppointment.avatarColor || '#4f46e5'
                                }}>
                                    {selectedAppointment.patientName?.substring(0, 2).toUpperCase() || 'N/A'}
                                </div>
                                <div style={styles.patientDetailsHeader}>
                                    <h3 style={{ fontSize: '1.5rem', color: '#0d8a5f', marginBottom: '5px' }}>
                                        {selectedAppointment.patientName || 'Unknown'}
                                    </h3>
                                    <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
                                        📞 {selectedAppointment.patientPhone || 'N/A'}
                                    </p>
                                </div>
                            </div>

                            <div style={styles.detailSection}>
                                <div style={styles.sectionHeading}>📅 Appointment Details</div>
                                <div style={styles.detailGrid}>
                                    <div style={styles.detailItem}>
                                        <div style={styles.detailLabel}>Appointment ID</div>
                                        <div style={styles.detailValue}>{selectedAppointment.appointmentId}</div>
                                    </div>
                                    <div style={styles.detailItem}>
                                        <div style={styles.detailLabel}>Date</div>
                                        <div style={styles.detailValue}>{selectedAppointment.date}</div>
                                    </div>
                                    <div style={styles.detailItem}>
                                        <div style={styles.detailLabel}>Time</div>
                                        <div style={styles.detailValue}>{selectedAppointment.time}</div>
                                    </div>
                                    <div style={styles.detailItem}>
                                        <div style={styles.detailLabel}>Service Type</div>
                                        <div style={styles.detailValue}>{selectedAppointment.serviceType}</div>
                                    </div>
                                </div>
                            </div>

                            {isRescheduleFormOpen ? (
                                <div style={styles.rescheduleSection}>
                                    <div style={styles.sectionHeading}>🔄 Reschedule Appointment</div>
                                    {rescheduleError && (
                                        <div style={styles.rescheduleError}>{rescheduleError}</div>
                                    )}
                                    <div style={styles.formGrid}>
                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>New Date</label>
                                            <input
                                                type="date"
                                                name="appointmentDate"
                                                value={rescheduleForm.appointmentDate}
                                                onChange={handleRescheduleFieldChange}
                                                min={new Date().toISOString().split('T')[0]}
                                                style={styles.formInput}
                                            />
                                        </div>
                                        <div style={styles.formGroup}>
                                            <label style={styles.label}>New Time</label>
                                            <input
                                                type="time"
                                                name="appointmentTime"
                                                value={rescheduleForm.appointmentTime}
                                                onChange={handleRescheduleFieldChange}
                                                style={styles.formInput}
                                            />
                                        </div>
                                        <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                            <label style={styles.label}>Reason for Reschedule</label>
                                            <textarea
                                                name="reason"
                                                value={rescheduleForm.reason}
                                                onChange={handleRescheduleFieldChange}
                                                placeholder="Enter why the appointment is being rescheduled"
                                                rows={3}
                                                style={{
                                                    ...styles.formInput,
                                                    resize: 'vertical',
                                                    minHeight: '90px'
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div style={styles.modalActions}>
                                        <button
                                            type="button"
                                            style={{ ...styles.modalBtn, ...styles.btnSaveReschedule }}
                                            onClick={handleSubmitReschedule}
                                        >
                                            💾 Save Reschedule
                                        </button>
                                        <button
                                            type="button"
                                            style={{ ...styles.modalBtn, ...styles.btnCancel }}
                                            onClick={() => {
                                                setIsRescheduleFormOpen(false)
                                                setRescheduleError('')
                                            }}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            ) : isCancelFormOpen ? (
                                <div style={styles.cancelSection}>
                                    <div style={styles.sectionHeading}>✕ Cancel Appointment</div>
                                    {cancelError && (
                                        <div style={styles.cancelError}>{cancelError}</div>
                                    )}
                                    <div style={styles.formGrid}>
                                        <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                            <label style={styles.label}>Cancellation Reason</label>
                                            <textarea
                                                name="reason"
                                                value={cancelForm.reason}
                                                onChange={handleCancelFieldChange}
                                                placeholder="Enter why the appointment is being cancelled"
                                                rows={3}
                                                style={{
                                                    ...styles.formInput,
                                                    resize: 'vertical',
                                                    minHeight: '90px'
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div style={styles.modalActions}>
                                        <button
                                            type="button"
                                            style={{ ...styles.modalBtn, ...styles.btnSaveCancel }}
                                            onClick={handleSubmitCancel}
                                        >
                                            💾 Confirm Cancel
                                        </button>
                                        <button
                                            type="button"
                                            style={{ ...styles.modalBtn, ...styles.btnCancel }}
                                            onClick={() => {
                                                setIsCancelFormOpen(false)
                                                setCancelError('')
                                            }}
                                        >
                                            Back
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div style={styles.modalActions}>
                                    {selectedAppointment.status !== 'Completed' ? (
                                        <>
                                            {selectedAppointment.status === 'Pending' && (
                                                <button
                                                    style={{ ...styles.modalBtn, ...styles.btnApprove }}
                                                    onClick={() =>
                                                        handleApproveAppointment(selectedAppointment.appointmentId)
                                                    }
                                                >
                                                    ✓ Approve
                                                </button>
                                            )}
                                            {selectedAppointment.status === 'Confirmed' && (
                                                <button
                                                    style={{ ...styles.modalBtn, ...styles.btnComplete }}
                                                    onClick={() =>
                                                        handleCompleteAppointment(selectedAppointment.appointmentId)
                                                    }
                                                >
                                                    ✓ Completed
                                                </button>
                                            )}
                                            <button
                                                style={{ ...styles.modalBtn, ...styles.btnReschedule }}
                                                onClick={openRescheduleForm}
                                            >
                                                🔄 Reschedule
                                            </button>
                                            <button
                                                style={{ ...styles.modalBtn, ...styles.btnCancel }}
                                                onClick={openCancelForm}
                                            >
                                                ✕ Cancel
                                            </button>
                                        </>
                                    ) : (
                                        <p style={{ textAlign: 'center', color: '#64748b' }}>
                                            This appointment is completed
                                        </p>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Edit Profile Modal */}
            {editingProfile && (
                <div style={styles.modalOverlay} onClick={() => setEditingProfile(false)}>
                    <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>Edit Vendor Profile</h2>
                            <button style={styles.modalClose} onClick={() => setEditingProfile(false)}>×</button>
                        </div>
                        <div style={styles.modalBody}>
                            <div style={styles.patientHeader}>
                                <div style={{
                                    ...styles.patientAvatarLarge,
                                    background: 'linear-gradient(135deg, #0d8a5f 0%, #2c7a7b 100%)',
                                    color: 'white'
                                }}>
                                    🏥
                                </div>
                                <div style={styles.patientDetailsHeader}>
                                    <h3 style={{ fontSize: '1.5rem', color: '#0d8a5f', marginBottom: '5px' }}>
                                        {profileData.vendorName}
                                    </h3>
                                    <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Update your business information</p>
                                </div>
                            </div>

                            <div style={styles.detailSection}>
                                <div style={styles.sectionHeading}>🏥 Business Information</div>
                                <div style={styles.formGrid}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Hospital/Clinic Name</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.vendorName}
                                            onChange={(e) => setProfileData({ ...profileData, vendorName: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Firm Name</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.vendorFirmName}
                                            onChange={(e) => setProfileData({ ...profileData, vendorFirmName: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Type of Service</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.vendorType}
                                            onChange={(e) => setProfileData({ ...profileData, vendorType: e.target.value })}
                                            placeholder="e.g., Hospital, Clinic, Diagnostic"
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Generated PIN</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.generatePin}
                                            readOnly
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={styles.detailSection}>
                                <div style={styles.sectionHeading}>📍 Contact Information</div>
                                <div style={styles.formGrid}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Phone Number</label>
                                        <input
                                            type="tel"
                                            style={styles.formInput}
                                            value={profileData.mobileNumber}
                                            onChange={(e) => setProfileData({ ...profileData, mobileNumber: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Pincode</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.pinCode}
                                            onChange={(e) => setProfileData({ ...profileData, pinCode: e.target.value })}
                                        />
                                    </div>
                                    <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                        <label style={styles.label}>Address Line 1</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.addressLine1}
                                            onChange={(e) => setProfileData({ ...profileData, addressLine1: e.target.value })}
                                        />
                                    </div>
                                    <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                                        <label style={styles.label}>Address Line 2</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.addressLine2}
                                            onChange={(e) => setProfileData({ ...profileData, addressLine2: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>City</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.city}
                                            onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Taluka</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.taluka}
                                            onChange={(e) => setProfileData({ ...profileData, taluka: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>District</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.district}
                                            onChange={(e) => setProfileData({ ...profileData, district: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>State</label>
                                        <input
                                            type="text"
                                            style={styles.formInput}
                                            value={profileData.state}
                                            onChange={(e) => setProfileData({ ...profileData, state: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={styles.detailSection}>
                                <div style={styles.sectionHeading}>⏰ Working Hours & Services</div>
                                <div style={styles.formGrid}>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Opening Time</label>
                                        <input
                                            type="time"
                                            style={styles.formInput}
                                            value={profileData.openingTime}
                                            onChange={(e) => setProfileData({ ...profileData, openingTime: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Closing Time</label>
                                        <input
                                            type="time"
                                            style={styles.formInput}
                                            value={profileData.closingTime}
                                            onChange={(e) => setProfileData({ ...profileData, closingTime: e.target.value })}
                                        />
                                    </div>
                                    <div style={styles.formGroup}>
                                        <label style={styles.label}>Discount %</label>
                                        <input
                                            type="number"
                                            style={styles.formInput}
                                            value={profileData.discount}
                                            onChange={(e) => setProfileData({ ...profileData, discount: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={styles.modalActions}>
                                <button
                                    style={{ ...styles.modalBtn, ...styles.btnApprove }}
                                    onClick={handleSaveProfile}
                                >
                                    💾 Save Changes
                                </button>
                                <button
                                    style={{ ...styles.modalBtn, ...styles.btnCancel }}
                                    onClick={() => setEditingProfile(false)}
                                >
                                    ✕ Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

const styles = {
    vendorProfileCard: {
        background: 'white',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        marginBottom: '20px',
    },
    profileHeader: {
        background: 'linear-gradient(135deg, #0d8a5f 0%, #2c7a7b 100%)',
        padding: '30px',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '20px',
    },
    profileContent: {
        display: 'flex',
        alignItems: 'center',
        gap: '25px',
        position: 'relative',
        zIndex: 1,
        flexWrap: 'wrap',
    },
    vendorLogo: {
        width: '100px',
        height: '100px',
        background: 'white',
        borderRadius: '15px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '3rem',
        boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
    },
    vendorInfo: {
        color: 'white',
        flex: 1,
    },
    editProfileBtn: {
        background: 'rgba(255, 255, 255, 0.2)',
        border: '2px solid rgba(255, 255, 255, 0.4)',
        color: 'white',
        padding: '10px 20px',
        borderRadius: '8px',
        fontSize: '0.95rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.3s',
        whiteSpace: 'nowrap',
    },
    vendorBadges: {
        display: 'flex',
        gap: '10px',
        marginTop: '10px',
        flexWrap: 'wrap',
    },
    badge: {
        background: 'rgba(255, 255, 255, 0.2)',
        padding: '5px 12px',
        borderRadius: '12px',
        color: 'white',
        fontSize: '0.85rem',
    },
    profileBody: {
        padding: '25px 30px',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '20px',
    },
    profileStat: {
        textAlign: 'center',
        padding: '15px',
        background: '#f8fafc',
        borderRadius: '12px',
    },
    profileStatValue: {
        fontSize: '1.8rem',
        fontWeight: 'bold',
        color: '#0d8a5f',
    },
    profileStatLabel: {
        color: '#64748b',
        fontSize: '0.85rem',
        marginTop: '5px',
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '15px',
        marginBottom: '20px',
    },
    statCard: {
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
        transition: 'transform 0.2s',
    },
    statHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '10px',
    },
    statIcon: {
        width: '50px',
        height: '50px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.5rem',
        marginRight: '15px',
    },
    statInfo: {
        flex: 1,
    },
    statTitle: {
        color: '#64748b',
        fontSize: '0.85rem',
        fontWeight: 600,
    },
    statValue: {
        fontSize: '1.8rem',
        fontWeight: 'bold',
        color: '#1e293b',
        marginTop: '5px',
    },
    statChange: {
        fontSize: '0.8rem',
        marginTop: '8px',
    },
    appointmentsSection: {
        background: 'white',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
    },
    sectionHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '15px',
        flexWrap: 'wrap',
        gap: '15px',
    },
    sectionTitle: {
        fontSize: '1.2rem',
        fontWeight: 600,
        color: '#1e293b',
        margin: 0,
    },
    filterTabs: {
        display: 'flex',
        gap: '8px',
        flexWrap: 'wrap',
    },
    filterTab: {
        padding: '6px 16px',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        background: 'white',
        cursor: 'pointer',
        fontSize: '0.85rem',
        transition: 'all 0.3s',
    },
    filterTabActive: {
        background: '#7dd3c0',
        color: 'white',
        borderColor: '#7dd3c0',
    },
    searchBarContainer: {
        position: 'relative',
        marginBottom: '15px',
    },
    searchIcon: {
        position: 'absolute',
        left: '12px',
        top: '50%',
        transform: 'translateY(-50%)',
        color: '#7dd3c0',
    },
    searchInput: {
        width: '100%',
        padding: '10px 12px 10px 40px',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        outline: 'none',
        fontSize: '0.9rem',
        fontFamily: 'inherit',
    },
    tableContainer: {
        overflowX: 'auto',
    },
    appointmentsTable: {
        width: '100%',
        borderCollapse: 'collapse',
        minWidth: '600px',
    },
    th: {
        textAlign: 'left',
        padding: '12px',
        color: '#64748b',
        fontWeight: 600,
        fontSize: '0.85rem',
        background: '#f8fafc',
        borderBottom: '1px solid #f1f5f9',
    },
    td: {
        padding: '12px',
        borderBottom: '1px solid #f1f5f9',
        fontSize: '0.9rem',
    },
    tr: {
        cursor: 'pointer',
    },
    patientInfo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    patientAvatar: {
        width: '40px',
        height: '40px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 600,
        fontSize: '0.85rem',
    },
    statusBadge: {
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: '10px',
        fontSize: '0.8rem',
        fontWeight: 600,
    },
    statusConfirmed: {
        background: '#dcfce7',
        color: '#15803d',
    },
    statusPending: {
        background: '#fef3c7',
        color: '#b45309',
    },
    statusCompleted: {
        background: '#dbeafe',
        color: '#1e40af',
    },
    actionBtn: {
        padding: '6px 14px',
        borderRadius: '6px',
        border: 'none',
        cursor: 'pointer',
        fontSize: '0.8rem',
        fontWeight: 600,
        transition: 'all 0.3s',
        background: '#7dd3c0',
        color: 'white',
    },
    modalOverlay: {
        display: 'flex',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        zIndex: 1000,
        justifyContent: 'center',
        alignItems: 'center',
        padding: '20px',
        overflowY: 'auto',
    },
    modalContent: {
        background: 'white',
        borderRadius: '16px',
        maxWidth: '700px',
        width: '100%',
        maxHeight: '90vh',
        overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
    },
    modalHeader: {
        background: 'linear-gradient(135deg, #0d8a5f 0%, #2c7a7b 100%)',
        padding: '20px 25px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    modalTitle: {
        color: 'white',
        fontSize: '1.3rem',
        fontWeight: 600,
        margin: 0,
    },
    modalClose: {
        background: 'rgba(255, 255, 255, 0.2)',
        border: 'none',
        color: 'white',
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        fontSize: '1.3rem',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s',
    },
    modalBody: {
        padding: '25px',
    },
    patientHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        padding: '15px',
        background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
        borderRadius: '10px',
        marginBottom: '20px',
    },
    patientAvatarLarge: {
        width: '70px',
        height: '70px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.8rem',
        fontWeight: 'bold',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
        flexShrink: 0,
    },
    patientDetailsHeader: {
        flex: 1,
    },
    detailSection: {
        marginBottom: '20px',
    },
    sectionHeading: {
        fontSize: '0.95rem',
        fontWeight: 700,
        color: '#0d8a5f',
        marginBottom: '12px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    detailGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
    },
    detailItem: {
        background: '#f8fafc',
        padding: '12px',
        borderRadius: '8px',
        borderLeft: '4px solid #7dd3c0',
    },
    detailLabel: {
        fontSize: '0.8rem',
        color: '#64748b',
        fontWeight: 600,
        marginBottom: '5px',
    },
    detailValue: {
        fontSize: '0.95rem',
        color: '#1e293b',
        fontWeight: 600,
    },
    modalActions: {
        display: 'flex',
        gap: '10px',
        marginTop: '20px',
        paddingTop: '15px',
        borderTop: '1px solid #f1f5f9',
        flexWrap: 'wrap',
    },
    modalBtn: {
        flex: 1,
        minWidth: '100px',
        padding: '10px 16px',
        border: 'none',
        borderRadius: '8px',
        fontSize: '0.9rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.3s',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
    },
    btnApprove: {
        background: '#dcfce7',
        color: '#15803d',
    },
    btnReschedule: {
        background: '#fef3c7',
        color: '#b45309',
    },
    btnSaveReschedule: {
        background: '#d1fae5',
        color: '#047857',
    },
    btnSaveCancel: {
        background: '#fee2e2',
        color: '#991b1b',
    },
    btnCancel: {
        background: '#fee2e2',
        color: '#b91c1c',
    },
    btnComplete: {
        background: '#d1fae5',
        color: '#047857',
    },
    rescheduleSection: {
        marginTop: '10px',
        padding: '16px',
        borderRadius: '12px',
        background: '#f8fafc',
        border: '1px solid #dbeafe',
    },
    rescheduleError: {
        marginBottom: '12px',
        padding: '10px 12px',
        borderRadius: '8px',
        background: '#fee2e2',
        color: '#b91c1c',
        fontSize: '0.9rem',
        fontWeight: 600,
    },
    cancelSection: {
        marginTop: '10px',
        padding: '16px',
        borderRadius: '12px',
        background: '#fff7ed',
        border: '1px solid #fed7aa',
    },
    cancelError: {
        marginBottom: '12px',
        padding: '10px 12px',
        borderRadius: '8px',
        background: '#fee2e2',
        color: '#b91c1c',
        fontSize: '0.9rem',
        fontWeight: 600,
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
        gap: '12px',
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
    },
    label: {
        fontSize: '0.8rem',
        color: '#64748b',
        fontWeight: 600,
        marginBottom: '6px',
    },
    formInput: {
        padding: '8px 10px',
        border: '1px solid #e2e8f0',
        borderRadius: '6px',
        fontSize: '0.9rem',
        fontFamily: 'inherit',
    },
}

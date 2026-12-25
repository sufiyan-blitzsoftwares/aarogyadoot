// import {
//     cilMedicalCross,
//     cilChild,
//     cilMagnifyingGlass,
//     cilHospital,
//     cilBrush,
//     cilLeaf,
//     cilFile,
//     cilScreenSmartphone,
//     cilHealing,
//     cilBank,
//     cilCarAlt,
//     cilDrop,
//     cilSitemap,
//     cilUserPlus,
//     cilCalendar,
//     cilArrowThickRight,
// } from '@coreui/icons'
// import CIcon from '@coreui/icons-react'
// import { CCol, CRow, CWidgetStatsD, CWidgetStatsF } from '@coreui/react'
// import React, { useEffect, useState } from 'react'
// import axios from 'axios'
// import { Link } from 'react-router-dom'
// import Cookies from 'js-cookie';

// import enquiriesIcon from 'src/assets/images/enquiriesIcon.png'
// import userIcon from 'src/assets/images/userIcon.png'
// import vendorIcon from 'src/assets/images/vendorIcon.png'

// import general_physician from 'src/assets/images/services/general_physician.png'
// import ayurvedic_clinic from 'src/assets/images/services/ayurvedic_clinic.png'
// import blood_bank from 'src/assets/images/services/blood_bank.png'
// import children_opd from 'src/assets/images/services/children_opd.png'
// import dermatologist from 'src/assets/images/services/dermatologist.png'
// import ent_hospital from 'src/assets/images/services/ent_hospital.png'
// import eyes_hospital from 'src/assets/images/services/eyes_hospital.png'
// import medical_generic from 'src/assets/images/services/medical_generic.png'
// import multi_speciality_hospital from 'src/assets/images/services/multi_speciality_hospital.png'
// import pathology from 'src/assets/images/services/pathology.png'
// import speciality_hospital from 'src/assets/images/services/speciality_hospital.png'
// import sonography from 'src/assets/images/services/sonography.png'
// import ambulance from 'src/assets/images/services/ambulance.png'
// import multi_speciality_with_yojna from 'src/assets/images/services/multi_speciality_with_yojna.png'
// import govt_yojna from 'src/assets/images/services/govt_yojna.png'


// export default function AdminDashboard() {
//     const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
//     const [userCounts, setUserCounts] = useState({ total: 0, today: 0 })
//     const [vendorCounts, setVendorCounts] = useState({ total: 0, today: 0 })
//     const [vendorTypeCounts, setVendorTypeCounts] = useState({})
//     const [memberCounts, setMemberCounts] = useState({ total: 0, today: 0 })


//     useEffect(() => {
//         axios
//             .get(`${import.meta.env.VITE_API_URL}admin/dashboard-counts.php`)
//             .then((response) => {
//                 setUserCounts(response.data.user)
//                 setVendorCounts(response.data.vendor)
//                 setVendorTypeCounts(response.data.vendorTypeCounts)
//                 setMemberCounts(response.data.member)
//                 console.log("member",response.data)
//             })
//             .catch((error) => console.error('Error fetching counts:', error))
//     }, [])

//     const [enquiriesCounts, setEnquiriesCounts] = useState({ total: 0, today: 0 })

//     useEffect(() => {
//         if (userInfo.extraDetails?.vendor_id) {
//             axios
//                 .get(`${import.meta.env.VITE_API_URL}vendor/dashboard-counts.php`, {
//                     params: { vendorId: userInfo.extraDetails?.vendor_id },
//                 })
//                 .then((response) => {
//                     setEnquiriesCounts(response.data.enquiry)
//                 })
//                 .catch((error) => console.error('Error fetching counts:', error))
//         }
//     }, [])

//     const vendorTypes = [
//         'General Physician',
//         'Children OPD',
//         'Eyes Hospital',
//         'ENT Hospital',
//         'Dermatologist',
//         'Ayurvedic Clinic',
//         'Pathology',
//         'Sonography / X-Ray / CT Scan',
//         'Medical / Generic',
//         'Govt Yojna',
//         'Ambulance',
//         'Blood Bank',
//         'Speciality Hospital',
//         'Multi-Speciality Hospital',
//         'Multi-Speciality with Yojna',
//     ]

//     const vendorTypeDetails = {
//         'General Physician': {
//             icon: general_physician,
//             color: 'default',
//             path: '/vendor/general-physician',
//         },
//         'Children OPD': { icon: children_opd, color: 'default', path: '/vendor/children-opd' },
//         'Eyes Hospital': { icon: eyes_hospital, color: 'default', path: '/vendor/eyes-hospital' },
//         'ENT Hospital': { icon: ent_hospital, color: 'default', path: '/vendor/ent-hospital' },
//         Dermatologist: { icon: dermatologist, color: 'default', path: '/vendor/dermatologist' },
//         'Ayurvedic Clinic': { icon: ayurvedic_clinic, color: 'default', path: '/vendor/ayurvedic-clinic' },
//         Pathology: { icon: pathology, color: 'default', path: '/vendor/pathology' },
//         "Sonography / X-Ray / CT Scan": { title: "Sonography / X-Ray / CT Scan", icon: sonography, color: 'default', path: '/vendor/sonography' },
//         'Medical / Generic': { icon: medical_generic, color: 'default', path: '/vendor/medical-generic' },
//         'Govt Yojna': { icon: govt_yojna, color: 'default', path: '/vendor/govt-yojna' },
//         Ambulance: { icon: ambulance, color: 'default', path: '/vendor/ambulance' },
//         'Blood Bank': { icon: blood_bank, color: 'default', path: '/vendor/blood-bank' },
//         'Speciality Hospital': {
//             icon: speciality_hospital,
//             color: 'default',
//             path: '/vendor/speciality-hospital',
//         },
//         'Multi-Speciality Hospital': {
//             icon: multi_speciality_hospital,
//             color: 'default',
//             path: '/vendor/multi-speciality-hospital',
//         },
//         'Multi-Speciality with Yojna': {
//             icon: multi_speciality_with_yojna,
//             color: 'default',
//             path: '/vendor/multi-speciality-with-yojna',
//         },
//     }

//     return (
//         <>
//             <CRow xs={{ gutter: 4 }}>
//                 <CCol sm={12} xl={12} xxl={12}>
//                     <CRow xs={{ gutter: 4 }}>
//                         {userInfo.userRole == 'vendor' && (
//                             <CCol xs={12} sm={6} xl={4} xxl={4}>
//                                 <CWidgetStatsF
//                                     padding={false}
//                                     icon={<img width={75} src={enquiriesIcon} size="xl" />}
//                                     value="Enquiries"
//                                     title={
//                                         <>
//                                             Total: {enquiriesCounts.total}
//                                             <br />
//                                             Today: {enquiriesCounts.today}
//                                         </>
//                                     }
//                                     color={'default'}
//                                     footer={
//                                         <>
//                                             <Link className="btn btn-secondary btn-sm" to={'/manage-enquiries'}>
//                                                 <CIcon icon={cilArrowThickRight} /> View All
//                                             </Link>
//                                         </>
//                                     }
//                                 />
//                             </CCol>
//                         )}
//                     </CRow>
//                 </CCol>
//                 <CCol sm={12} xl={12} xxl={12}>
//                     <CRow xs={{ gutter: 4 }}>
//                         {userInfo.userRole == 'admin' && (
//                             <>
//                                 <CCol xs={12} sm={6} xl={4} xxl={4}>
//                                     <CWidgetStatsF
//                                         padding={false}
//                                         icon={<img width={75} src={userIcon} size="xl" />}
//                                         value="Users"
//                                         title={
//                                             <>
//                                                 Total: {userCounts.total}
//                                                 <br />
//                                                 Today: {userCounts.today}
//                                             </>
//                                         }
//                                         color={'default'}
//                                         footer={
//                                             <>
//                                                 <Link className="btn btn-secondary btn-sm" to={'/manage-users'}>
//                                                     <CIcon icon={cilArrowThickRight} /> View All
//                                                 </Link>
//                                             </>
//                                         }
//                                     />
//                                 </CCol>
//                                 <CCol xs={12} sm={6} xl={4} xxl={4}>
//                                     <CWidgetStatsF
//                                         padding={false}
//                                         icon={<img width={75} src={vendorIcon} size="xl" />}
//                                         value="Vendors"
//                                         title={
//                                             <>
//                                                 Total: {vendorCounts.total}
//                                                 <br />
//                                                 Today: {vendorCounts.today}
//                                             </>
//                                         }
//                                         color={'default'}
//                                         footer={
//                                             <>
//                                                 <Link className="btn btn-secondary btn-sm" to={'/manage-vendors'}>
//                                                     <CIcon icon={cilArrowThickRight} /> View All
//                                                 </Link>
//                                             </>
//                                         }
//                                     />
//                                 </CCol>

//                                 <CCol xs={12} sm={6} xl={4} xxl={4}>
//                                     <CWidgetStatsF
//                                         padding={false}
//                                         icon={<img width={75} src={vendorIcon} size="xl" />}
//                                         value="Members"
//                                         title={
//                                             <>
//                                                 Total: {memberCounts.total}
//                                                 <br />
//                                                 Today: {memberCounts.today}
//                                             </>
//                                         }
//                                         color={'default'}
//                                         footer={
//                                             <>
//                                                 <Link className="btn btn-secondary btn-sm" to={'/manage-members'}>
//                                                     <CIcon icon={cilArrowThickRight} /> View All
//                                                 </Link>
//                                             </>
//                                         }
//                                     />
//                                 </CCol>

//                                 <CCol xs={12} sm={12} xl={12} xxl={12}></CCol>
//                             </>)}
//                         {vendorTypes.map((vendorType) => {
//                             const vendorTypeDetail = vendorTypeDetails[vendorType] || {}
//                             return (
//                                 <CCol xs={12} sm={6} xl={4} xxl={4} key={vendorType}>
//                                     <CWidgetStatsF
//                                         padding={false}
//                                         icon={<img width={75} src={vendorTypeDetail.icon} size="xl" />}
//                                         value={vendorTypeCounts[vendorType]?.vendorCount || 0}
//                                         title={
//                                             <>
//                                                 {vendorTypeDetail.title ? vendorTypeDetail.title : vendorType}
//                                                 {userInfo.userRole == 'admin' && (
//                                                     <>
//                                                         <br />
//                                                         {vendorTypeCounts[vendorType]?.appointmentCount > 0 ? (
//                                                             <span className="badge bg-primary">
//                                                                 Appointments: {vendorTypeCounts[vendorType]?.appointmentCount}
//                                                             </span>
//                                                         ) : (
//                                                             <span className="badge bg-secondary">No Appointments</span>
//                                                         )}
//                                                     </>
//                                                 )}
//                                             </>
//                                         }
//                                         color={vendorTypeDetail.color || 'info'}
//                                         footer={
//                                             <>
//                                                 <Link className="btn btn-secondary btn-sm" to={vendorTypeDetail.path}>
//                                                     <CIcon icon={cilArrowThickRight} /> View All
//                                                 </Link>
//                                             </>
//                                         }
//                                     />
//                                 </CCol>
//                             )
//                         })}
//                     </CRow>
//                 </CCol>
//             </CRow>
//         </>
//     )
// }
import {
    cilMedicalCross,
    cilChild,
    cilMagnifyingGlass,
    cilHospital,
    cilBrush,
    cilLeaf,
    cilFile,
    cilScreenSmartphone,
    cilHealing,
    cilBank,
    cilCarAlt,
    cilDrop,
    cilSitemap,
    cilUserPlus,
    cilCalendar,
    cilArrowThickRight,
} from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { CCol, CRow, CWidgetStatsD, CWidgetStatsF } from '@coreui/react'
import { CChart } from '@coreui/react-chartjs'
import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { Link } from 'react-router-dom'
import Cookies from 'js-cookie'

import enquiriesIcon from 'src/assets/images/enquiriesIcon.png'
import userIcon from 'src/assets/images/userIcon.png'
import vendorIcon from 'src/assets/images/vendorIcon.png'
import vendorIcon1 from 'src/assets/images/vendorIcon1.png'
import memberIcon from 'src/assets/images/memberIcon.png'

import general_physician from 'src/assets/images/services/general_physician.png'
import ayurvedic_clinic from 'src/assets/images/services/ayurvedic_clinic.png'
import blood_bank from 'src/assets/images/services/blood_bank.png'
import children_opd from 'src/assets/images/services/children_opd.png'
import dermatologist from 'src/assets/images/services/dermatologist.png'
import ent_hospital from 'src/assets/images/services/ent_hospital.png'
import eyes_hospital from 'src/assets/images/services/eyes_hospital.png'
import medical_generic from 'src/assets/images/services/medical_generic.png'
import multi_speciality_hospital from 'src/assets/images/services/multi_speciality_hospital.png'
import pathology from 'src/assets/images/services/pathology.png'
import speciality_hospital from 'src/assets/images/services/speciality_hospital.png'
import sonography from 'src/assets/images/services/sonography.png'
import ambulance from 'src/assets/images/services/ambulance.png'
import multi_speciality_with_yojna from 'src/assets/images/services/multi_speciality_with_yojna.png'
import govt_yojna from 'src/assets/images/services/govt_yojna.png'

export default function AdminDashboard() {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    const [userCounts, setUserCounts] = useState({ total: 0, today: 0 })
    const [vendorCounts, setVendorCounts] = useState({ total: 0, today: 0 })
    const [vendorTypeCounts, setVendorTypeCounts] = useState({})
    const [memberCounts, setMemberCounts] = useState({ total: 0, today: 0 })
    const [isServicesOpen, setIsServicesOpen] = useState(false)

    useEffect(() => {
        axios
            .get(`${import.meta.env.VITE_API_URL}admin/dashboard-counts.php`)
            .then((response) => {
                setUserCounts(response.data.user)
                setVendorCounts(response.data.vendor)
                setVendorTypeCounts(response.data.vendorTypeCounts)
                setMemberCounts(response.data.member)
                console.log('member', response.data)
            })
            .catch((error) => console.error('Error fetching counts:', error))
    }, [])

    const [enquiriesCounts, setEnquiriesCounts] = useState({ total: 0, today: 0 })

    useEffect(() => {
        if (userInfo.extraDetails?.vendor_id) {
            axios
                .get(`${import.meta.env.VITE_API_URL}vendor/dashboard-counts.php`, {
                    params: { vendorId: userInfo.extraDetails?.vendor_id },
                })
                .then((response) => {
                    setEnquiriesCounts(response.data.enquiry)
                })
                .catch((error) => console.error('Error fetching counts:', error))
        }
    }, [])

    const vendorTypes = [
        'General Physician',
        'Children OPD',
        'Eyes Hospital',
        'ENT Hospital',
        'Dermatologist',
        'Ayurvedic Clinic',
        'Pathology',
        'Sonography / X-Ray / CT Scan',
        'Medical / Generic',
        'Govt Yojna',
        'Ambulance',
        'Blood Bank',
        'Speciality Hospital',
        'Multi-Speciality Hospital',
        'Multi-Speciality with Yojna',
    ]

    const vendorTypeDetails = {
        'General Physician': {
            icon: general_physician,
            color: 'default',
            path: '/vendor/general-physician',
        },
        'Children OPD': { icon: children_opd, color: 'default', path: '/vendor/children-opd' },
        'Eyes Hospital': { icon: eyes_hospital, color: 'default', path: '/vendor/eyes-hospital' },
        'ENT Hospital': { icon: ent_hospital, color: 'default', path: '/vendor/ent-hospital' },
        Dermatologist: { icon: dermatologist, color: 'default', path: '/vendor/dermatologist' },
        'Ayurvedic Clinic': { icon: ayurvedic_clinic, color: 'default', path: '/vendor/ayurvedic-clinic' },
        Pathology: { icon: pathology, color: 'default', path: '/vendor/pathology' },
        'Sonography / X-Ray / CT Scan': {
            title: 'Sonography / X-Ray / CT Scan',
            icon: sonography,
            color: 'default',
            path: '/vendor/sonography',
        },
        'Medical / Generic': { icon: medical_generic, color: 'default', path: '/vendor/medical-generic' },
        'Govt Yojna': { icon: govt_yojna, color: 'default', path: '/vendor/govt-yojna' },
        Ambulance: { icon: ambulance, color: 'default', path: '/vendor/ambulance' },
        'Blood Bank': { icon: blood_bank, color: 'default', path: '/vendor/blood-bank' },
        'Speciality Hospital': {
            icon: speciality_hospital,
            color: 'default',
            path: '/vendor/speciality-hospital',
        },
        'Multi-Speciality Hospital': {
            icon: multi_speciality_hospital,
            color: 'default',
            path: '/vendor/multi-speciality-hospital',
        },
        'Multi-Speciality with Yojna': {
            icon: multi_speciality_with_yojna,
            color: 'default',
            path: '/vendor/multi-speciality-with-yojna',
        },
    }

    // --- Existing vendor-type chart data ---
    const chartLabels = vendorTypes
    const chartValues = vendorTypes.map((type) => {
        const countData = vendorTypeCounts[type]
        return typeof countData === 'object' && countData !== null
            ? countData.vendorCount || countData.count || 0
            : countData || 0
    })

    // --- NEW: Summary chart (Users / Vendors / Members) ---
    const summaryChartLabels = ['Users', 'Vendors', 'Members']
    const summaryTotalValues = [userCounts.total, vendorCounts.total, memberCounts.total]
    const summaryTodayValues = [userCounts.today, vendorCounts.today, memberCounts.today]

    return (
        <>
            <style>{`
                .modern-dashboard-container {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    min-height: 100vh;
                    padding: 24px;
                }

                .modern-stats-card {
                    background: white;
                    border-radius: 16px;
                    padding: 24px;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
                    transition: all 0.3s ease;
                    position: relative;
                    overflow: hidden;
                    margin-bottom: 20px;
                }

                .modern-stats-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    height: 4px;
                    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
                }

                .modern-stats-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
                }

                .card-icon-wrapper {
                    width: 80px;
                    height: 80px;
                    border-radius: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 16px;
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
                }

                .card-icon-wrapper img {
                    width: 50px;
                    height: 50px;
                    object-fit: contain;
                }

                .stats-title {
                    font-size: 32px;
                    font-weight: 700;
                    color: #1a202c;
                    margin-bottom: 8px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                .stats-label {
                    font-size: 14px;
                    font-weight: 600;
                    color: #718096;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                    margin-bottom: 12px;
                }

                .stats-details {
                    display: flex;
                    gap: 16px;
                    margin-bottom: 16px;
                }

                .stats-item {
                    flex: 1;
                    padding: 12px;
                    background: #f7fafc;
                    border-radius: 8px;
                    text-align: center;
                }

                .stats-item-value {
                    font-size: 20px;
                    font-weight: 700;
                    color: #2d3748;
                    margin-bottom: 4px;
                }

                .stats-item-label {
                    font-size: 12px;
                    color: #718096;
                    font-weight: 500;
                }

                .modern-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px 20px;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    font-size: 14px;
                    text-decoration: none;
                    transition: all 0.3s ease;
                    box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.3);
                }

                .modern-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 15px -3px rgba(102, 126, 234, 0.4);
                    color: white;
                    text-decoration: none;
                }

                .progress-bar-container {
                    width: 100%;
                    height: 8px;
                    background: #e2e8f0;
                    border-radius: 4px;
                    overflow: hidden;
                    margin-top: 12px;
                }

                .progress-bar-fill {
                    height: 100%;
                    background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
                    border-radius: 4px;
                    transition: width 0.5s ease;
                }

                .dashboard-header {
                    background: white;
                    border-radius: 16px;
                    padding: 24px;
                    margin-bottom: 24px;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }

                .dashboard-header h1 {
                    font-size: 28px;
                    font-weight: 700;
                    color: #1a202c;
                    margin: 0 0 8px 0;
                }

                .dashboard-header p {
                    color: #718096;
                    margin: 0;
                    font-size: 14px;
                }

                .accordion-header {
                    cursor: pointer;
                    user-select: none;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    transition: all 0.3s ease;
                }

                .accordion-header:hover {
                    opacity: 0.8;
                }

                .accordion-icon {
                    font-size: 24px;
                    transition: transform 0.3s ease;
                    color: #667eea;
                    font-weight: bold;
                }

                .accordion-icon.open {
                    transform: rotate(180deg);
                }

                .accordion-content {
                    max-height: 0;
                    overflow: hidden;
                    transition: max-height 0.4s ease-out, opacity 0.3s ease-out;
                    opacity: 0;
                }

                .accordion-content.open {
                    max-height: 5000px;
                    opacity: 1;
                    transition: max-height 0.5s ease-in, opacity 0.3s ease-in;
                }

                .services-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
                    gap: 20px;
                    margin-top: 24px;
                }

                .service-card {
                    background: white;
                    border-radius: 12px;
                    padding: 20px;
                    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
                    transition: all 0.3s ease;
                    cursor: pointer;
                }

                .service-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.12);
                }

                .service-icon {
                    width: 60px;
                    height: 60px;
                    border-radius: 12px;
                    background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 12px;
                }

                .service-icon img {
                    width: 36px;
                    height: 36px;
                    object-fit: contain;
                }

                .service-name {
                    font-size: 14px;
                    font-weight: 600;
                    color: #2d3748;
                    margin-bottom: 8px;
                }

                .service-count {
                    font-size: 24px;
                    font-weight: 700;
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    background-clip: text;
                }

                /* Graph wrapper */
                .chart-wrapper {
                    background: white;
                    border-radius: 12px;
                    padding: 12px;
                    margin-bottom: 50px;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                    height: 400px;
                }

                @media (max-width: 768px) {
                    .modern-dashboard-container {
                        padding: 16px;
                    }

                    .stats-details {
                        flex-direction: column;
                        gap: 8px;
                    }

                    .services-grid {
                        grid-template-columns: 1fr;
                    }

                    .chart-wrapper {
                        padding: 12px;
                        height: 300px;
                    }
                }
            `}</style>

            <div className="modern-dashboard-container">
                {/* Dashboard Header */}
                <div className="dashboard-header">
                    <h1>Dashboard Overview</h1>
                    <p>Welcome back! Here's what's happening with your platform today.</p>
                </div>

                <CRow xs={{ gutter: 4 }}>
                    <CCol sm={12} xl={12} xxl={12}>
                        <CRow xs={{ gutter: 4 }}>
                            {userInfo.userRole == 'vendor' && (
                                <CCol xs={12} sm={6} xl={4} xxl={4}>
                                    <div className="modern-stats-card">
                                        <div className="card-icon-wrapper">
                                            <img src={enquiriesIcon} alt="Enquiries" />
                                        </div>
                                        <div className="stats-label">Enquiries</div>
                                        <div className="stats-details">
                                            <div className="stats-item">
                                                <div className="stats-item-value">{enquiriesCounts.total}</div>
                                                <div className="stats-item-label">Total</div>
                                            </div>
                                            <div className="stats-item">
                                                <div className="stats-item-value">{enquiriesCounts.today}</div>
                                                <div className="stats-item-label">Today</div>
                                            </div>
                                        </div>
                                        <div className="progress-bar-container">
                                            <div
                                                className="progress-bar-fill"
                                                style={{
                                                    width: `${
                                                        enquiriesCounts.total > 0
                                                            ? (enquiriesCounts.today / enquiriesCounts.total) * 100
                                                            : 0
                                                    }%`,
                                                }}
                                            ></div>
                                        </div>
                                        <Link className="modern-btn mt-3" to={'/manage-enquiries'}>
                                            <CIcon icon={cilArrowThickRight} /> View All Enquiries
                                        </Link>
                                    </div>
                                </CCol>
                            )}
                        </CRow>
                    </CCol>

                    <CCol sm={12} xl={12} xxl={12}>
                        <CRow xs={{ gutter: 4 }}>
                            {userInfo.userRole == 'admin' && (
                                <>
                                    <CCol xs={12} sm={6} xl={4} xxl={4}>
                                        <div className="modern-stats-card">
                                            <div className="card-icon-wrapper">
                                                <img src={userIcon} alt="Users" />
                                            </div>
                                            <div className="stats-label">Total Users</div>
                                            <div className="stats-title">{userCounts.total}</div>
                                            <div className="stats-details">
                                                <div className="stats-item">
                                                    <div className="stats-item-value">{userCounts.today}</div>
                                                    <div className="stats-item-label">Joined Today</div>
                                                </div>
                                                <div className="stats-item">
                                                    <div className="stats-item-value">
                                                        {userCounts.total - userCounts.today}
                                                    </div>
                                                    <div className="stats-item-label">Previous</div>
                                                </div>
                                            </div>
                                            <div className="progress-bar-container">
                                                <div
                                                    className="progress-bar-fill"
                                                    style={{
                                                        width: `${
                                                            userCounts.total > 0
                                                                ? (userCounts.today / userCounts.total) * 100
                                                                : 0
                                                        }%`,
                                                    }}
                                                ></div>
                                            </div>
                                            <Link className="modern-btn mt-3" to={'/manage-users'}>
                                                <CIcon icon={cilArrowThickRight} /> View All Users
                                            </Link>
                                        </div>
                                    </CCol>

                                    <CCol xs={12} sm={6} xl={4} xxl={4}>
                                        <div className="modern-stats-card">
                                            <div className="card-icon-wrapper">
                                                <img src={vendorIcon1} alt="Vendors" />
                                            </div>
                                            <div className="stats-label">Total Vendors</div>
                                            <div className="stats-title">{vendorCounts.total}</div>
                                            <div className="stats-details">
                                                <div className="stats-item">
                                                    <div className="stats-item-value">{vendorCounts.today}</div>
                                                    <div className="stats-item-label">Joined Today</div>
                                                </div>
                                                <div className="stats-item">
                                                    <div className="stats-item-value">
                                                        {vendorCounts.total - vendorCounts.today}
                                                    </div>
                                                    <div className="stats-item-label">Previous</div>
                                                </div>
                                            </div>
                                            <div className="progress-bar-container">
                                                <div
                                                    className="progress-bar-fill"
                                                    style={{
                                                        width: `${
                                                            vendorCounts.total > 0
                                                                ? (vendorCounts.today / vendorCounts.total) * 100
                                                                : 0
                                                        }%`,
                                                    }}
                                                ></div>
                                            </div>
                                            <Link className="modern-btn mt-3" to={'/manage-vendors'}>
                                                <CIcon icon={cilArrowThickRight} /> View All Vendors
                                            </Link>
                                        </div>
                                    </CCol>

                                    <CCol xs={12} sm={6} xl={4} xxl={4}>
                                        <div className="modern-stats-card">
                                            <div className="card-icon-wrapper">
                                                <img src={memberIcon} alt="Members" />
                                            </div>
                                            <div className="stats-label">Total Members</div>
                                            <div className="stats-title">{memberCounts.total}</div>
                                            <div className="stats-details">
                                                <div className="stats-item">
                                                    <div className="stats-item-value">{memberCounts.today}</div>
                                                    <div className="stats-item-label">Joined Today</div>
                                                </div>
                                                <div className="stats-item">
                                                    <div className="stats-item-value">
                                                        {memberCounts.total - memberCounts.today}
                                                    </div>
                                                    <div className="stats-item-label">Previous</div>
                                                </div>
                                            </div>
                                            <div className="progress-bar-container">
                                                <div
                                                    className="progress-bar-fill"
                                                    style={{
                                                        width: `${
                                                            memberCounts.total > 0
                                                                ? (memberCounts.today / memberCounts.total) * 100
                                                                : 0
                                                        }%`,
                                                    }}
                                                ></div>
                                            </div>
                                            <Link className="modern-btn mt-3" to={'/manage-members'}>
                                                <CIcon icon={cilArrowThickRight} /> View All Members
                                            </Link>
                                        </div>
                                    </CCol>
                                </>
                            )}
                        </CRow>

                        {/* NEW: Users / Vendors / Members chart (for admin) */}
                        {userInfo.userRole == 'admin' && (
                            <div className="chart-wrapper">
                                <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600, color: '#1a202c' }}>
                                    Users, Vendors & Members (Total vs Today)
                                </h3>
                                <CChart
                                    type="bar"
                                    data={{
                                        labels: summaryChartLabels,
                                        datasets: [
                                            {
                                                label: 'Total',
                                                backgroundColor: '#667eea',
                                                borderRadius: 4,
                                                data: summaryTotalValues,
                                            },
                                            {
                                                label: 'Today',
                                                backgroundColor: '#764ba2',
                                                borderRadius: 4,
                                                data: summaryTodayValues,
                                            },
                                        ],
                                    }}
                                    options={{
                                        maintainAspectRatio: false,
                                        plugins: {
                                            legend: {
                                                display: true,
                                                position: 'top',
                                            },
                                        },
                                        scales: {
                                            x: {
                                                grid: {
                                                    display: false,
                                                },
                                                ticks: {
                                                    color: '#718096',
                                                    font: { size: 12 },
                                                },
                                            },
                                            y: {
                                                beginAtZero: true,
                                                grid: {
                                                    color: '#f1f5f9',
                                                },
                                                ticks: {
                                                    color: '#718096',
                                                    precision: 0,
                                                },
                                            },
                                        },
                                    }}
                                />
                            </div>
                        )}

                        {/* Services Grid & vendor-type chart */}
                        {userInfo.userRole == 'admin' && Object.keys(vendorTypeCounts).length > 0 && (
                            <CRow>
                                <CCol xs={12}>
                                    <div className="dashboard-header" style={{ marginTop: '24px' }}>
                                        <div
                                            className="accordion-header"
                                            onClick={() => setIsServicesOpen(!isServicesOpen)}
                                        >
                                            <div>
                                                <h2
                                                    style={{
                                                        fontSize: '22px',
                                                        fontWeight: '700',
                                                        color: '#1a202c',
                                                        margin: '0 0 8px 0',
                                                    }}
                                                >
                                                    Services Overview
                                                </h2>
                                                <p
                                                    style={{
                                                        color: '#718096',
                                                        margin: '0',
                                                        fontSize: '14px',
                                                    }}
                                                >
                                                    Track all registered healthcare services
                                                </p>
                                            </div>
                                            <div className={`accordion-icon ${isServicesOpen ? 'open' : ''}`}>▼</div>
                                        </div>
                                    </div>
                                    <div className={`accordion-content ${isServicesOpen ? 'open' : ''}`}>
                                        {/* Existing vendor type bar chart */}
                                        <div className="chart-wrapper">
                                            <CChart
                                                type="bar"
                                                data={{
                                                    labels: chartLabels,
                                                    datasets: [
                                                        {
                                                            label: 'Registered Vendors',
                                                            backgroundColor: '#764ba2',
                                                            borderRadius: 4,
                                                            hoverBackgroundColor: '#667eea',
                                                            data: chartValues,
                                                        },
                                                    ],
                                                }}
                                                options={{
                                                    maintainAspectRatio: false,
                                                    plugins: {
                                                        legend: {
                                                            display: false,
                                                        },
                                                    },
                                                    scales: {
                                                        x: {
                                                            grid: {
                                                                display: false,
                                                            },
                                                            ticks: {
                                                                color: '#718096',
                                                                font: {
                                                                    size: 11,
                                                                },
                                                            },
                                                        },
                                                        y: {
                                                            beginAtZero: true,
                                                            grid: {
                                                                color: '#f1f5f9',
                                                            },
                                                            ticks: {
                                                                color: '#718096',
                                                                precision: 0,
                                                            },
                                                        },
                                                    },
                                                }}
                                            />
                                        </div>

                                        <div className="services-grid">
                                            {vendorTypes.map((type) => {
                                                const details = vendorTypeDetails[type]
                                                const countData = vendorTypeCounts[type]
                                                const count =
                                                    typeof countData === 'object' && countData !== null
                                                        ? countData.vendorCount || countData.count || 0
                                                        : countData || 0
                                                return (
                                                    <Link
                                                        key={type}
                                                        to={details.path}
                                                        style={{ textDecoration: 'none' }}
                                                    >
                                                        <div className="service-card">
                                                            <div className="service-icon">
                                                                <img src={details.icon} alt={type} />
                                                            </div>
                                                            <div className="service-name">
                                                                {details.title || type}
                                                            </div>
                                                            <div className="service-count">{count}</div>
                                                        </div>
                                                    </Link>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </CCol>
                            </CRow>
                        )}
                    </CCol>
                </CRow>
            </div>
        </>
    )
}

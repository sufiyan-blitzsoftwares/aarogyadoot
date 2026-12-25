import React from 'react'
import { AppFooter, AppHeader, AppSidebar } from '../../components'
import CIcon from '@coreui/icons-react'
import { useParams, useNavigate } from 'react-router-dom'
import { cilBank, cilBrush, cilCalendar, cilCalendarCheck, cilCarAlt, cilChild, cilDrop, cilFile, cilHealing, cilHome, cilHospital, cilLeaf, cilMagnifyingGlass, cilMedicalCross, cilPencil, cilScreenSmartphone, cilSitemap, cilSpeedometer, cilUserPlus, cilAccountLogout, cilPeople, cilUser, cilImage } from '@coreui/icons'
import { CContainer, CNavItem, CNavTitle, CButton } from '@coreui/react'
import AdminManageUsers from './AdminManageUsers'
import AdminManageMembers from './AdminManageMembers'
import AdminViewMembers from './AdminViewMembers'
import AdminManageVendors from './AdminManageVendors'
import AdminDashboard from './AdminDashboard'
import AdminManageVendorService from './AdminManageVendorService'
import AdminAppointments from './AdminAppointments'
import AdminAdvertisements from './AdminAdvertisements'
import Cookies from 'js-cookie';
import UserEditProfile from '../User/UserEditProfile'
import VendorEditProfile from '../VendorUser/VendorEditProfile'
import VendorManageEnquiries from '../VendorUser/VendorManageEnquiries'
import MemberDasboard from '../Member/MemberDashboard'
import UserCounts from '../Member/UserCounts'

import userIcon from 'src/assets/images/userIcon.png'
import vendorIcon from 'src/assets/images/vendorIcon.png'
import editProfileIcon from 'src/assets/images/editProfileIcon.jpg'


export default function AdminUser({ page }) {
    const { id } = useParams();
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
    const rawUserId = String(userInfo?.extraDetails?.aarogyadootUserId || '').trim()
    const hasValidUserId =
        rawUserId !== '' &&
        rawUserId.toLowerCase() !== 'n/a' &&
        rawUserId.toLowerCase() !== 'not available'
    
    const handleLogout = () => {
        // Clear all authentication data
        localStorage.removeItem('authToken');
        localStorage.removeItem('userInfo');
        localStorage.clear();
        
        // Add a small delay to ensure state clears before navigation
        setTimeout(() => {
            navigate('/', { replace: true });
        }, 100);
    }
    
    const vendorsNavItem = {
        component: CNavItem,
        name: 'Vendors',
        to: '/vendors',
        icon: <CIcon icon={cilHospital} customClassName="nav-icon" />,
        ...(hasValidUserId
            ? {}
            : {
                disabled: true,
                badge: { color: 'warning', text: 'User ID required' },
            }),
    }

    let _nav = [
        {
            component: CNavItem,
            name: 'Home',
            to: '/',
            icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
        },
        {
            component: CNavTitle,
            name: 'Manage',
            show: 'show'
        },
        {
            component: CNavItem,
            name: 'Edit Profile',
            to: '/edit-profile',
            icon: <img width={30} src={editProfileIcon} size="xl" className="nav-icon" />,
            show: 'show'
        },
        ...(userInfo.userRole === 'member' ? [{
  component: CNavItem,
  name: 'Member Dashboard',
  to: '/member-dashboard',
  icon: <img width={30} src={editProfileIcon} size="xl" className="nav-icon" />,
}] : []),
        {
            component: CNavTitle,
            name: 'Master',
            show: 'show'
        },
        {
            component: CNavItem,
            name: "Manage Enquiries",
            to: '/manage-enquiries',
            icon: <CIcon icon={cilCalendar} customClassName="nav-icon" />,
            show: 'show',
        },
        {
            component: CNavItem,
            name: "Closed Enquiries",
            to: '/closed-enquiries',
            icon: <CIcon icon={cilCalendarCheck} customClassName="nav-icon" />,
            show: 'show',
        },
        {
            component: CNavItem,
            name: 'Users',
            to: '/manage-users',
            icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Vendors',
            to: '/manage-vendors',
            icon: <CIcon icon={cilHospital} customClassName="nav-icon" />,
        },
      ...(userInfo.userRole === 'admin' ? [{
  component: CNavItem,
  name: 'Members',
  to: '/manage-members',
  icon: <CIcon icon={cilUser} customClassName="nav-icon" />,
}, {
  component: CNavItem,
  name: 'Advertisements',
  to: '/advertisements',
  icon: <CIcon icon={cilImage} customClassName="nav-icon" />,
}, {
  component: CNavItem,
  name: 'Users Post',
  to: '/user-advertisements',
  icon: <CIcon icon={cilImage} customClassName="nav-icon" />,
}, {
  component: CNavItem,
  name: 'Appointments',
  to: '/appointments',
  icon: <CIcon icon={cilCalendar} customClassName="nav-icon" />,
}, {
  component: CNavItem,
  name: 'User Patients',
  to: '/user-patients',
  icon: <CIcon icon={cilPeople} customClassName="nav-icon" />,
}] : []),
    ];

    if (userInfo.userRole == 'vendor') {
        _nav = _nav.filter(item => item.name !== 'Users');
        _nav = _nav.filter(item => item.name !== 'Vendors');
        _nav = _nav.filter(item => item.name !== 'Appointments');
        _nav = _nav.filter(item => item.name !== 'User Patients');
    }
    // else if (userInfo.userRole == 'user') {
    else if (['user', 'member'].includes(userInfo.userRole)) {
        _nav = [
            {
                component: CNavItem,
                name: 'Home',
                to: '/',
                icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
            },
            {
                component: CNavTitle,
                name: 'Manage',
                show: 'show'
            },
            {
                component: CNavItem,
                name: 'Edit Profile',
                to: '/edit-profile',
                icon: <img width={30} src={editProfileIcon} size="xl" className="nav-icon" />,
                show: 'show'
            },
            ...(userInfo.userRole === 'user' && page === 'Edit Profile'
                ? [vendorsNavItem]
                : []),
            ...(userInfo.userRole === 'member'
                ? [{
                    component: CNavItem,
                    name: 'Member Dashboard',
                    to: '/member-dashboard',
                    icon: <img width={30} src={editProfileIcon} size="xl" className="nav-icon" />,
                }]
                : []),
        ];
    }
    else {
        _nav = _nav.filter(item => item.name !== 'Manage');
        _nav = _nav.filter(item => item.name !== 'Edit Profile');
        _nav = _nav.filter(item => item.name !== 'Manage Enquiries');
        _nav = _nav.filter(item => item.name !== 'Closed Enquiries');
    }

    return (
        <div>
            <AppSidebar navigation={_nav} onLogout={handleLogout} />
            <div className="wrapper d-flex flex-column min-vh-100">
                <AppHeader page={page} />
                <div className="body flex-grow-1">
                    <CContainer className={userInfo.userRole == 'member' && page == "Member Dashboard" ? "" : "px-4"} lg>
                        {page == "Home" && (<AdminDashboard />)}
                        {/* {userInfo.userRole != 'user' && page == "Manage Users" && (<AdminManageUsers />)}
                        {userInfo.userRole != 'user' && page == "Manage Vendors" && (<AdminManageVendors />)}
                        {userInfo.userRole !== 'user' && page === 'Manage Members' && <AdminManageMembers />}
                        {userInfo.userRole !== 'user' && page === 'View Members' && <AdminViewMembers id={id} />} */}

                        {!['user', 'member'].includes(userInfo.userRole) && page == "Manage Users" && (<AdminManageUsers page="Manage Users" />)}
                        {!['user', 'member'].includes(userInfo.userRole) && page == "User Patients" && (<AdminManageUsers page="User Patients" />)}
                        {!['user', 'member'].includes(userInfo.userRole) && page == "Manage Vendors" && (<AdminManageVendors />)}
                        {!['user', 'member'].includes(userInfo.userRole) && page === 'Manage Members' && <AdminManageMembers />}
                        {userInfo.userRole == 'admin' && page === 'Advertisements' && <AdminAdvertisements />}
                        {userInfo.userRole == 'admin' && page === 'Users Post' && (
                            <AdminAdvertisements
                                section="our_works"
                                heading="Users Post Images"
                                addButtonText="Add Users Post"
                                emptyText="No users post images added yet."
                                titlePlaceholder="Users Post Title"
                                showCategory={true}
                            />
                        )}
                        {!['user', 'member'].includes(userInfo.userRole) && page === 'Appointments' && <AdminAppointments />}
                        {!['user', 'member'].includes(userInfo.userRole) && page === 'View Members' && <AdminViewMembers id={id} />}
                        {userInfo.userRole =='admin' && page === 'Member Users Count' && <UserCounts id={id} />}



                        {/* {userInfo.userRole == 'user' && page == "Edit Profile" && (<UserEditProfile />)} */}
                        {['user', 'member'].includes(userInfo.userRole) && page == "Edit Profile" && (<UserEditProfile />)}
                        {userInfo.userRole == 'member' && page == "Member Dashboard" && (<MemberDasboard />)}



                        {userInfo.userRole == 'vendor' && page == "Edit Profile" && (<VendorEditProfile />)}
                        {userInfo.userRole == 'vendor' && page == "Manage Enquiries" && (<VendorManageEnquiries />)}
                        {userInfo.userRole == 'vendor' && page == "Closed Enquiries" && (<VendorManageEnquiries closed={true} />)}

                        {page && page === "General Physician" && (
                            <AdminManageVendorService type="General Physician" />
                        )}
                        {page && page === "Children OPD" && (
                            <AdminManageVendorService type="Children OPD" />
                        )}
                        {page && page === "Eyes Hospital" && (
                            <AdminManageVendorService type="Eyes Hospital" />
                        )}
                        {page && page === "ENT Hospital" && (
                            <AdminManageVendorService type="ENT Hospital" />
                        )}
                        {page && page === "Dermatologist" && (
                            <AdminManageVendorService type="Dermatologist" />
                        )}
                        {page && page === "Ayurvedic Clinic" && (
                            <AdminManageVendorService type="Ayurvedic Clinic" />
                        )}
                        {page && page === "Pathology" && (
                            <AdminManageVendorService type="Pathology" />
                        )}
                        {page && page === "Sonography / X-Ray / CT Scan" && (
                            <AdminManageVendorService type="Sonography / X-Ray / CT Scan" />
                        )}
                        {page && page === "Medical / Generic" && (
                            <AdminManageVendorService type="Medical / Generic" />
                        )}
                        {page && page === "Govt Yojna" && (
                            <AdminManageVendorService type="Govt Yojna" />
                        )}
                        {page && page === "Ambulance" && (
                            <AdminManageVendorService type="Ambulance" />
                        )}
                        {page && page === "Blood Bank" && (
                            <AdminManageVendorService type="Blood Bank" />
                        )}
                        {page && page === "Speciality Hospital" && (
                            <AdminManageVendorService type="Speciality Hospital" />
                        )}
                        {page && page === "Multi-Speciality with Yojna" && (
                            <AdminManageVendorService type="Multi-Speciality with Yojna" />
                        )}
                        {page && page === "Multi-Speciality Hospital" && (
                            <AdminManageVendorService type="Multi-Speciality Hospital" />
                        )}
                    </CContainer>
                    {/* <AppContent /> */}</div>
                <AppFooter />
            </div>
        </div>
    )
}








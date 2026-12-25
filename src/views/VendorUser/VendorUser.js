import React from 'react'
import { AppFooter, AppHeader } from '../../components'
import CIcon from '@coreui/icons-react'
import { cilBank, cilBrush, cilCalendar, cilCalendarCheck, cilCarAlt, cilChild, cilDrop, cilFile, cilHealing, cilHome, cilHospital, cilLeaf, cilMagnifyingGlass, cilMedicalCross, cilPencil, cilScreenSmartphone, cilSitemap, cilSpeedometer, cilAccountLogout, cilUserPlus } from '@coreui/icons'
import { CContainer, CNavItem, CNavTitle } from '@coreui/react'
import { useNavigate } from 'react-router-dom'
import VendorDashboard from './VendorDashboard'
import Cookies from 'js-cookie';
import VendorEditProfile from './VendorEditProfile'
import VendorManageEnquiries from './VendorManageEnquiries'
import './VendorResponsive.css'

// Add responsive sidebar styles
const responsiveSidebarStyles = `
    @media (max-width: 1024px) {
        /* Tablet Layout */
        .vendor-sidebar {
            width: 240px !important;
        }
        
        .vendor-main-content {
            padding-bottom: 0 !important;
        }
    }
    
    @media (max-width: 768px) {
        /* Mobile Layout */
        body { margin: 0; padding: 0; }
        
        /* Main Flex Container */
        .vendor-flex-container {
            flex-direction: column-reverse !important;
        }
        
        /* Sidebar becomes bottom navigation */
        .vendor-sidebar {
            width: 100% !important;
            height: auto !important;
            min-height: auto !important;
            flex-direction: row !important;
            position: fixed !important;
            bottom: 0 !important;
            left: 0 !important;
            right: 0 !important;
            z-index: 999 !important;
            border-radius: 12px 12px 0 0;
            box-shadow: 0 -8px 32px rgba(13, 138, 95, 0.15) !important;
            display: flex !important;
        }
        
        /* Hide Sidebar Header on mobile */
        .vendor-sidebar-header {
            display: none !important;
        }
        
        .vendor-logo-container {
            display: none !important;
        }
        
        .vendor-logo {
            display: none !important;
        }
        
        .vendor-logo-text {
            display: none !important;
        }
        
        /* Navigation Menu - Horizontal */
        .vendor-nav-menu {
            flex: 1 !important;
            flex-direction: row !important;
            padding: 0 !important;
            gap: 0 !important;
            overflow-x: auto !important;
            width: 100%;
            display: flex !important;
        }
        
        /* Nav Items - Vertical icon + text */
        .vendor-nav-item {
            flex: 1 !important;
            min-flex-basis: 70px;
            flex-direction: column !important;
            gap: 4px !important;
            padding: 8px 4px !important;
            border-radius: 0 !important;
            font-size: 0.65rem !important;
            height: 75px !important;
            border: none !important;
            justify-content: center !important;
            align-items: center !important;
        }
        
        .vendor-nav-icon {
            font-size: 1.4rem !important;
        }
        
        .vendor-nav-label {
            display: block !important;
            text-align: center !important;
            line-height: 1.1;
            font-size: 0.6rem !important;
        }
        
        .vendor-nav-indicator {
            display: none !important;
        }
        
        /* Sidebar Footer - becomes right button */
        .vendor-sidebar-footer {
            padding: 0 !important;
            border-top: none !important;
            border-left: 1px solid rgba(255, 255, 255, 0.1) !important;
            display: flex !important;
            align-items: center !important;
            flex-shrink: 0;
            width: auto !important;
        }
        
        .vendor-logout-btn {
            width: auto !important;
            min-width: 70px !important;
            padding: 8px 4px !important;
            border-radius: 0 !important;
            font-size: 0.6rem !important;
            height: 75px !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 3px !important;
            border: none !important;
            background: rgba(255, 255, 255, 0.15) !important;
        }
        
        .vendor-logout-btn span {
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            gap: 3px !important;
        }
        
        /* Main Content Area */
        .vendor-main-content {
            flex: 1 !important;
            padding-bottom: 85px !important;
        }
        
        .vendor-content-area {
            padding: 12px !important;
        }
    }
    
    @media (max-width: 576px) {
        /* Extra small mobile */
        .vendor-nav-item {
            height: 70px !important;
            padding: 6px 2px !important;
            font-size: 0.55rem !important;
            min-flex-basis: 60px;
        }
        
        .vendor-nav-icon {
            font-size: 1.2rem !important;
        }
        
        .vendor-nav-label {
            font-size: 0.55rem !important;
        }
        
        .vendor-logout-btn {
            height: 70px !important;
            min-width: 60px !important;
            padding: 6px 2px !important;
            font-size: 0.55rem !important;
        }
        
        .vendor-main-content {
            padding-bottom: 80px !important;
        }
        
        .vendor-content-area {
            padding: 8px !important;
        }
    }
    
    @media (max-width: 480px) {
        /* Very small mobile */
        .vendor-nav-item {
            height: 65px !important;
            padding: 4px 0 !important;
            font-size: 0.5rem !important;
        }
        
        .vendor-nav-icon {
            font-size: 1rem !important;
        }
        
        .vendor-logout-btn {
            height: 65px !important;
            padding: 4px 0 !important;
        }
        
        .vendor-main-content {
            padding-bottom: 75px !important;
        }
    }
`

// Inject styles
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement('style')
    styleSheet.textContent = responsiveSidebarStyles
    document.head.appendChild(styleSheet)
}

export default function VendorUser({ page }) {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
    const navigate = useNavigate();
    const _nav = [
        {
            component: CNavItem,
            name: 'Home',
            to: '/',
            icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
            show: 'show'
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
            icon: <CIcon icon={cilPencil} customClassName="nav-icon" />,
            show: 'show'
        },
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
            component: CNavTitle,
            name: 'Services',
        },
        {
            component: CNavItem,
            name: 'General Physician',
            to: '/vendor/general-physician',
            icon: <CIcon icon={cilMedicalCross} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Children OPD',
            to: '/vendor/children-opd',
            icon: <CIcon icon={cilChild} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Eyes Hospital',
            to: '/vendor/eyes-hospital',
            icon: <CIcon icon={cilMagnifyingGlass} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'ENT Hospital',
            to: '/vendor/ent-hospital',
            icon: <CIcon icon={cilHospital} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Dermatologist',
            to: '/vendor/dermatologist',
            icon: <CIcon icon={cilBrush} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Ayurvedic Clinic',
            to: '/vendor/ayurvedic-clinic',
            icon: <CIcon icon={cilLeaf} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Pathology',
            to: '/vendor/pathology',
            icon: <CIcon icon={cilFile} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Sonography',
            to: '/vendor/sonography',
            icon: <CIcon icon={cilScreenSmartphone} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Medical / Generic',
            to: '/vendor/medical-generic',
            icon: <CIcon icon={cilHealing} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Govt Yojna',
            to: '/vendor/govt-yojna',
            icon: <CIcon icon={cilBank} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Ambulance',
            to: '/vendor/ambulance',
            icon: <CIcon icon={cilCarAlt} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Blood Bank',
            to: '/vendor/blood-bank',
            icon: <CIcon icon={cilDrop} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Speciality Hospital',
            to: '/vendor/speciality-hospital',
            icon: <CIcon icon={cilHospital} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Multi-Speciality Hospital',
            to: '/vendor/multi-speciality-hospital',
            icon: <CIcon icon={cilMedicalCross} customClassName="nav-icon" />,
        },
        {
            component: CNavItem,
            name: 'Multi-Speciality with Yojna',
            to: '/vendor/multi-speciality-with-yojna',
            icon: <CIcon icon={cilBank} customClassName="nav-icon" />,
        },
    ];

    const filteredNav = _nav.filter(item => item.show !== 'hide');

    return (
        <div className="vendor-flex-container" style={{ 
            display: 'flex', 
            minHeight: '100vh', 
            backgroundColor: '#f8fafc'
        }}>
            {/* Beautiful Custom Sidebar */}
            <div className="vendor-sidebar" style={styles.sidebar}>
                <div className="vendor-sidebar-header" style={styles.sidebarHeader}>
                    <div className="vendor-logo-text" style={styles.logoText}>
                        <div style={styles.logoTitle}>Aarogya Doot</div>
                        <div style={styles.logoSubtitle}>Vendor Portal</div>
                    </div>
                </div>

                <nav className="vendor-nav-menu" style={styles.navMenu}>
                    {[
                        { name: 'Dashboard', icon: '📊', path: 'Home' },
                        { name: 'Manage Enquiries', icon: '💬', path: 'Manage Enquiries' },
                        { name: 'Closed Enquiries', icon: '✓', path: 'Closed Enquiries' },
                        { name: 'Edit Profile', icon: '⚙️', path: 'Edit Profile' },
                    ].map((item, idx) => (
                        <button
                            key={idx}
                            className="vendor-nav-item"
                            style={{
                                ...styles.navItem,
                                ...(page === item.path ? styles.navItemActive : {})
                            }}
                            onClick={() => {
                                // navigate using react-router to avoid full page reload
                                const p = item.path;
                                if (p === 'Home') navigate('/');
                                else if (p === 'Edit Profile') navigate('/edit-profile');
                                else if (p === 'Manage Enquiries') navigate('/manage-enquiries');
                                else if (p === 'Closed Enquiries') navigate('/closed-enquiries');
                                else {
                                    // fallback: try to map route by name or use root
                                    navigate('/');
                                }
                            }}
                        >
                            <span className="vendor-nav-icon" style={styles.navIcon}>{item.icon}</span>
                            <span className="vendor-nav-label" style={styles.navLabel}>{item.name}</span>
                            {page === item.path && <span className="vendor-nav-indicator" style={styles.navIndicator}>›</span>}
                        </button>
                    ))}
                </nav>

                <div className="vendor-sidebar-footer" style={styles.sidebarFooter}>
                    <button
                        className="vendor-logout-btn"
                        style={styles.logoutBtn}
                        onClick={() => {
                            // clear local session and reload page to show landing page
                            try {
                                localStorage.removeItem('userInfo')
                            } catch (e) {}
                            try {
                                Cookies.remove('userInfo')
                            } catch (e) {}
                            // Full page reload so App.js re-evaluates routing
                            window.location.href = '/';
                        }}
                    >
                        <span style={{display: 'inline-flex', alignItems: 'center', gap: '8px'}}>
                            <CIcon icon={cilAccountLogout} customClassName="nav-icon" />
                            <span>Logout</span>
                        </span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="vendor-main-content" style={{ 
                flex: 1, 
                display: 'flex', 
                flexDirection: 'column'
            }}>
                <AppHeader page={page} />
                <div className="vendor-content-area" style={{ flex: 1, overflow: 'auto', padding: '20px' }}>
                    <div style={{ width: '100%', margin: '0 auto' }}>
                        {page == "Home" && (<VendorDashboard />)}
                        {page == "Edit Profile" && (<VendorEditProfile />)}
                        {page == "Manage Enquiries" && (<VendorManageEnquiries />)}
                        {page == "Closed Enquiries" && (<VendorManageEnquiries closed={true} />)}


                        {/* {page && page === "General Physician" && (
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
                        {page && page === "Sonography" && (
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
                        )} */}
                    </div>
                </div>
                <AppFooter />
            </div>
        </div>
    )
}

const styles = {
    sidebar: {
        width: '280px',
        background: 'linear-gradient(135deg, #0d8a5f 0%, #2c7a7b 100%)',
        color: 'white',
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 8px 32px rgba(13, 138, 95, 0.15)',
        position: 'relative',
        height: 'auto',
        minHeight: '100vh',
        flexShrink: 0,
    },
    sidebarHeader: {
        padding: '20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    },
    logoText: {
        flex: 1,
    },
    logoTitle: {
        fontSize: '1.1rem',
        fontWeight: 700,
        color: 'white',
    },
    logoSubtitle: {
        fontSize: '0.85rem',
        color: 'rgba(255, 255, 255, 0.85)',
        marginTop: '2px',
    },
    navMenu: {
        flex: 1,
        padding: '20px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        borderRadius: '10px',
        border: 'none',
        background: 'rgba(255, 255, 255, 0.08)',
        color: 'rgba(255, 255, 255, 0.75)',
        cursor: 'pointer',
        fontSize: '0.95rem',
        fontWeight: 500,
        transition: 'all 0.3s ease',
        position: 'relative',
    },
    navItemActive: {
        background: 'rgba(255, 255, 255, 0.25)',
        color: 'white',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.2)',
    },
    navIcon: {
        fontSize: '1.3rem',
        minWidth: '24px',
    },
    navLabel: {
        flex: 1,
        textAlign: 'left',
    },
    navIndicator: {
        fontSize: '1.5rem',
        fontWeight: 700,
    },
    sidebarFooter: {
        padding: '20px 12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
    },
    logoutBtn: {
        width: '100%',
        padding: '12px 16px',
        background: 'rgba(255, 255, 255, 0.15)',
        border: '2px solid rgba(255, 255, 255, 0.3)',
        color: 'white',
        borderRadius: '10px',
        fontSize: '0.95rem',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'all 0.3s ease',
    },
}

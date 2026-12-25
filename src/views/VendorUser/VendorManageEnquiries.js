import React, { useEffect } from 'react'
import PatientEnquiries from '../AdminUser/PatientEnquiries'
import Cookies from 'js-cookie';

// Add responsive styles for VendorManageEnquiries wrapper
const wrapperStyles = `
    @media (max-width: 1024px) {
        .vendor-enquiries-wrapper {
            padding: 15px;
        }
    }

    @media (max-width: 768px) {
        .vendor-enquiries-wrapper {
            padding: 12px;
            margin-bottom: 20px;
        }
    }

    @media (max-width: 576px) {
        .vendor-enquiries-wrapper {
            padding: 10px;
            margin-bottom: 80px;
        }
    }
`

// Inject wrapper styles
if (typeof document !== 'undefined') {
    const styleSheet = document.createElement('style')
    styleSheet.textContent = wrapperStyles
    document.head.appendChild(styleSheet)
}

export default function VendorManageEnquiries({ closed }) {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
    
    useEffect(() => {
        // Scroll to top when component mounts
        window.scrollTo(0, 0)
    }, [])
    
    return (
        <div className="vendor-enquiries-wrapper" style={{
            width: '100%',
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
            padding: '20px'
        }}>
            <PatientEnquiries 
                closed={closed} 
                vendorService={userInfo} 
                vendorId={userInfo.extraDetails.vendor_id} 
                type={userInfo.extraDetails.vendorType} 
            />
        </div>
    )
}

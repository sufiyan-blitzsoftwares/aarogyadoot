import React, { useState } from 'react'
import VendorFields from '../../layout/VendorFields'
import Cookies from 'js-cookie';
import { CAlert } from '@coreui/react';

export default function VendorEditProfile() {
    const [showMessage, setShowMessage] = useState('')
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');

    const handleSaveVendor = (savedVendor) => {
        setShowMessage('Updated successfully!')
        setTimeout(() => {
            setShowMessage('')
        }, 1000)
    }
    return (
        <>
            <div className="row">
                <div className="col-lg-1 col-12 mb-3">
                </div>
                <div className="col-lg-10 card card-body col-12 mb-4 ">
                    {showMessage && (
                        <>
                            <CAlert color="success">{showMessage}</CAlert>
                        </>
                    )}
                    <VendorFields initialData={userInfo.extraDetails} onSave={handleSaveVendor} />
                    <br />
                    {showMessage && (
                        <>
                            <CAlert color="success">{showMessage}</CAlert>
                        </>
                    )}
                </div>
            </div>
        </>
    )
}

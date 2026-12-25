import React, { useState,useEffect } from 'react'
import UserFields from '../../layout/UserFields'
import Cookies from 'js-cookie';
import { CAlert } from '@coreui/react';

export default function UserEditProfile() {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
    const [showMessage, setShowMessage] = useState("");

    const handleSaveUser = () => {
        setShowMessage("Updated successfully!");

        setTimeout(() => {
            setShowMessage("");
        }, 1000);
    };

    useEffect(()=>{
      console.log('userinfo',userInfo)
    },[])
    return (
        <>
            <div className="row">
                {/* <div className="col-lg-1 col-12 mb-3"> */}
                <div className="">

                </div>
                <div className="col-lg-10 card card-body col-12 mb-4 ">
                    {showMessage && (
                        <>
                            <CAlert color="success">{showMessage}</CAlert>
                        </>
                    )}
                    <UserFields
                        userRole={"user"}
                        initialData={userInfo.extraDetails}
                        onSave={handleSaveUser}
                    />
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

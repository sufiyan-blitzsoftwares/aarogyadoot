import React, { useState } from 'react'
import {
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CRow,
  CWidgetStatsB,
  CAlert,
  CButton,
} from '@coreui/react'
import { Link } from 'react-router-dom'
import VendorFields from '../../../layout/VendorFields'

const VendorRegister = () => {
  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center bg-register">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={9} lg={8} xl={7}>
            <br />
            <CCard className="mx-4">
              <CWidgetStatsB color="warning" inverse value="Vendor Registration" text="Join us as a healthcare vendor" />
              
              <CCardBody className="p-4">
                <h2 className="mb-4 text-center">Register as Vendor</h2>
                <p className="text-center text-muted mb-4">
                  Complete the form below to register your healthcare facility or service as a vendor with Aarogyadoot.
                </p>
                
                <VendorFields 
                  onSave={(vendorData) => {
                    alert('Vendor registered successfully!')
                    // Redirect or perform other actions
                  }}
                />

                <div className="text-center mt-4">
                  <p className="text-muted">
                    Already registered? <Link to="/login">Login here</Link>
                  </p>
                </div>

                <div className="text-center mt-3">
                  <Link to="/">
                    <CButton color="secondary" variant="outline">
                      ← Back to Home
                    </CButton>
                  </Link>
                </div>
              </CCardBody>
            </CCard>
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default VendorRegister

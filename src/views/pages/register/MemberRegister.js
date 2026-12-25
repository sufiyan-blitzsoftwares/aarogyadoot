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
import MemberFields from '../../../layout/MemberFields'

const MemberRegister = () => {
  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center bg-register">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={9} lg={8} xl={7}>
            <br />
            <CCard className="mx-4">
              <CWidgetStatsB color="success" inverse value="Member Registration" text="Become an Aarogyadoot Member" />
              
              <CCardBody className="p-4">
                <h2 className="mb-4 text-center">Register as Member</h2>
                <p className="text-center text-muted mb-4">
                  Join our community of healthcare members and get exclusive benefits and support.
                </p>
                
                <MemberFields 
                  onSave={(memberData) => {
                    alert('Member registered successfully!')
                    // Redirect or perform other actions
                  }}
                />

                <div className="text-center mt-4">
                  <p className="text-muted">
                    Already a member? <Link to="/login">Login here</Link>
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

export default MemberRegister

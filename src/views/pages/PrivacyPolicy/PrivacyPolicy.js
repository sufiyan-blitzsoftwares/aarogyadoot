import React from 'react'
import { CCol, CContainer, CRow } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilHome, cilMagnifyingGlass } from '@coreui/icons'
import { Link } from 'react-router-dom'
import logo from 'src/assets/images/logo.png'

const PrivacyPolicy = () => {
  return (
    <div className="bg-body-tertiary min-vh-100 d-flex flex-row align-items-center">
      <CContainer>
        <CRow className="justify-content-center">
          <CCol md={6}>
            <br />
            <div className="clearfix card card-body">
              <div>
                <Link to="/">
                  <img width={150} src={logo} className="sidebar-brand-full" />
                </Link>
              </div>
              <h1 className="float-start display-5 me-4">Privacy Policy</h1>
              <div className=" ">
                <hr />
                <p>
                  This Privacy Policy governs the manner in which Aarogya Doot collects, uses,
                  maintains, and discloses information collected from users (each, a "User") of the
                  Aarogya Doot mobile application ("App").
                </p>
                <h2 className="h5">Personal Identification Information</h2>
                <p>
                  We may collect personal identification information from Users in various ways,
                  including but not limited to when Users visit our App, register on the App, fill
                  out a form, and in connection with other activities, services, features, or
                  resources we make available on our App. Users may be asked for, as appropriate,
                  name, email address, phone number, and other relevant information.
                </p>
                <h2 className="h5">Non-personal Identification Information</h2>
                <p>
                  We may collect non-personal identification information about Users whenever they
                  interact with our App. Non-personal identification information may include the
                  browser name, the type of device, and technical information about Users' means of
                  connection to our App, such as the operating system and the Internet service
                  providers utilized and other similar information.
                </p>
                <h2 className="h5">How We Use Collected Information</h2>
                <p>
                  Aarogya Doot may collect and use Users' personal information for the
                  following purposes:
                </p>
                <p>
                  To personalize user experience: We may use information in the aggregate to
                  understand how our Users as a group use the services and resources provided on our
                  App.
                </p>
                <p>
                  To improve our App: We continually strive to improve our App offerings based on
                  the information and feedback we receive from you. To send periodic emails: We may
                  use the email address to respond to inquiries, questions, and/or other requests.
                </p>
                <h2 className="h5">How We Protect Your Information</h2>
                <p>
                  We adopt appropriate data collection, storage, and processing practices and
                  security measures to protect against unauthorized access, alteration, disclosure,
                  or destruction of your personal information, username, password, transaction
                  information, and data stored on our App.
                </p>
                <h2 className="h5">Sharing Your Personal Information</h2>
                <p>
                  We do not sell, trade, or rent Users' personal identification information to
                  others. We may share generic aggregated demographic information not linked to any
                  personal identification information regarding visitors and users with our business
                  partners, trusted affiliates, and advertisers for the purposes outlined above.
                </p>
                <h2 className="h5">Changes to This Privacy Policy</h2>
                <p>
                  Aarogya Doot has the discretion to update this privacy policy at any time.
                  When we do, we will revise the updated date at the bottom of this page. We
                  encourage Users to frequently check this page for any changes to stay informed
                  about how we are helping to protect the personal information we collect. You
                  acknowledge and agree that it is your responsibility to review this privacy policy
                  periodically and become aware of modifications.
                </p>
                <h2 className="h5">Your Acceptance of These Terms</h2>
                <p>
                  By using this App, you signify your acceptance of this policy. If you do not agree
                  to this policy, please do not use our App. Your continued use of the App following
                  the posting of changes to this policy will be deemed your acceptance of those
                  changes.
                </p>
                <h2 className="h5">Contacting Us</h2>
                <p>
                  If you have any questions about this Privacy Policy, the practices of this App, or
                  your dealings with this App.
                </p>
                <p>This document was last updated on 01-01-2024.</p>
                <Link className="btn btn-dark btn-sm" to="/">
                  <CIcon icon={cilHome} /> Back to Home Page
                </Link>
              </div>
            </div>
            <br />
          </CCol>
        </CRow>
      </CContainer>
    </div>
  )
}

export default PrivacyPolicy

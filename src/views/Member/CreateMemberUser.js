import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import {
  CButton,
  CForm,
  CFormFloating,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CSpinner,
  CAlert,
  CModal,
  CModalBody,
  CModalHeader,
  CModalTitle,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilSave, cilSearch } from '@coreui/icons'

const CreateMemberUser = ({ visible, onClose, onSuccess, memberId }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    mobileNumber: '',
    email: '',
    aarogyadootCardNumber: '',
    aarogyadootIdNumber: '',
    addressLine1: '',
    taluka: '',
    pinCode: '',
    district: '',
    state: '',
    password: '',
    confirmPassword: '',
    city: '',
  })

  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [loadingAddress, setLoadingAddress] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const loadAddressFromPin = () => {
    if (!formData.pinCode) {
      setErrors((prev) => ({ ...prev, pinCode: 'Please enter a pin code' }))
      return
    }
    setLoadingAddress(true)
    axios
      .get(`https://api.postalpincode.in/pincode/${formData.pinCode}`)
      .then((response) => {
        if (response.data[0]?.PostOffice && response.data[0].PostOffice.length > 0) {
          const addressDetails = response.data[0].PostOffice[0]
          setFormData((prev) => ({
            ...prev,
            taluka: addressDetails.Block || prev.taluka,
            district: addressDetails.District || prev.district,
            state: addressDetails.State || prev.state,
          }))
          setErrors((prev) => ({ ...prev, pinCode: '' }))
        }
      })
      .catch((err) => {
        console.error('Pincode lookup failed', err)
        setErrors((prev) => ({ ...prev, pinCode: 'Invalid pin code' }))
      })
      .finally(() => setLoadingAddress(false))
  }

  const validate = () => {
    const formErrors = {}
    const required = [
      'firstName',
      'lastName',
      'mobileNumber',
      'email',
      'addressLine1',
      'taluka',
      'pinCode',
      'district',
      'state',
      'password',
      'confirmPassword',
    ]

    required.forEach((f) => {
      if (!formData[f]) formErrors[f] = 'This field is required'
    })

    if (formData.mobileNumber && !/^[0-9]{10}$/.test(formData.mobileNumber.replace(/[^0-9]/g, ''))) {
      formErrors.mobileNumber = 'Mobile number must be 10 digits'
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      formErrors.email = 'Invalid email format'
    }

    if (formData.password !== formData.confirmPassword) {
      formErrors.confirmPassword = 'Passwords do not match'
    }

    if (formData.password && formData.password.length < 6) {
      formErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(formErrors)
    return Object.keys(formErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (!validate()) {
      return
    }

    setIsSubmitting(true)

    try {
      const submitData = new FormData()
      submitData.append('firstName', formData.firstName)
      submitData.append('lastName', formData.lastName)
      submitData.append('mobileNumber', formData.mobileNumber.replace(/[^0-9]/g, ''))
      submitData.append('email', formData.email)
      submitData.append('aarogyadootCardNumber', formData.aarogyadootCardNumber || '')
      submitData.append('aarogyadootIdNumber', formData.aarogyadootIdNumber || '')
      submitData.append('addressLine1', formData.addressLine1)
      submitData.append('taluka', formData.taluka)
      submitData.append('pinCode', formData.pinCode)
      submitData.append('district', formData.district)
      submitData.append('state', formData.state)
      submitData.append('city', formData.city || '')
      submitData.append('password', formData.password)
      submitData.append('confirmPassword', formData.confirmPassword)
      submitData.append('created_by', memberId)

      const res = await axios.post(`${import.meta.env.VITE_API_URL}register-user.php`, submitData)

      if (res.data.status === 'success') {
        setSuccessMessage('User created successfully! ✅')
        setTimeout(() => {
          resetForm()
          onSuccess && onSuccess()
          onClose()
        }, 1500)
      } else {
        setErrorMessage(res.data.message || 'Error creating user')
      }
    } catch (err) {
      console.error('Error creating user:', err)
      setErrorMessage(err.response?.data?.message || 'Error creating user. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      mobileNumber: '',
      email: '',
      aarogyadootCardNumber: '',
      aarogyadootIdNumber: '',
      addressLine1: '',
      taluka: '',
      pinCode: '',
      district: '',
      state: '',
      password: '',
      confirmPassword: '',
      city: '',
    })
    setErrors({})
    setErrorMessage('')
    setSuccessMessage('')
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  return (
    <CModal size="lg" visible={visible} onClose={handleClose} backdrop="static">
      <CModalHeader closeButton>
        <CModalTitle>Create New User</CModalTitle>
      </CModalHeader>
      <CModalBody style={{ maxHeight: '70vh', overflowY: 'auto' }}>
        {errorMessage && <CAlert color="danger" className="mb-3">{errorMessage}</CAlert>}
        {successMessage && <CAlert color="success" className="mb-3">{successMessage}</CAlert>}

        <CForm onSubmit={handleSubmit}>
          {/* Name Fields */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="firstName"
                  name="firstName"
                  placeholder="First Name"
                  value={formData.firstName}
                  onChange={handleChange}
                  invalid={!!errors.firstName}
                />
                <CFormLabel htmlFor="firstName">First Name *</CFormLabel>
                {errors.firstName && <small className="text-danger">{errors.firstName}</small>}
              </CFormFloating>
            </div>
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="lastName"
                  name="lastName"
                  placeholder="Last Name"
                  value={formData.lastName}
                  onChange={handleChange}
                  invalid={!!errors.lastName}
                />
                <CFormLabel htmlFor="lastName">Last Name *</CFormLabel>
                {errors.lastName && <small className="text-danger">{errors.lastName}</small>}
              </CFormFloating>
            </div>
          </div>

          {/* Mobile & Email */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="tel"
                  id="mobileNumber"
                  name="mobileNumber"
                  placeholder="Mobile Number"
                  value={formData.mobileNumber}
                  onChange={handleChange}
                  invalid={!!errors.mobileNumber}
                  maxLength="10"
                />
                <CFormLabel htmlFor="mobileNumber">Mobile Number (10 digits) *</CFormLabel>
                {errors.mobileNumber && <small className="text-danger">{errors.mobileNumber}</small>}
              </CFormFloating>
            </div>
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="email"
                  id="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  invalid={!!errors.email}
                />
                <CFormLabel htmlFor="email">Email *</CFormLabel>
                {errors.email && <small className="text-danger">{errors.email}</small>}
              </CFormFloating>
            </div>
          </div>

          {/* Card Numbers */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="aarogyadootCardNumber"
                  name="aarogyadootCardNumber"
                  placeholder="Aarogyadoot Card Number"
                  value={formData.aarogyadootCardNumber}
                  onChange={handleChange}
                />
                <CFormLabel htmlFor="aarogyadootCardNumber">Aarogyadoot Card Number</CFormLabel>
              </CFormFloating>
            </div>
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="aarogyadootIdNumber"
                  name="aarogyadootIdNumber"
                  placeholder="Aarogyadoot ID Number"
                  value={formData.aarogyadootIdNumber}
                  onChange={handleChange}
                />
                <CFormLabel htmlFor="aarogyadootIdNumber">Aarogyadoot ID Number</CFormLabel>
              </CFormFloating>
            </div>
          </div>

          {/* Address */}
          <div className="mb-3">
            <CFormFloating>
              <CFormInput
                type="text"
                id="addressLine1"
                name="addressLine1"
                placeholder="Address Line 1"
                value={formData.addressLine1}
                onChange={handleChange}
                invalid={!!errors.addressLine1}
              />
              <CFormLabel htmlFor="addressLine1">Address Line 1 *</CFormLabel>
              {errors.addressLine1 && <small className="text-danger">{errors.addressLine1}</small>}
            </CFormFloating>
          </div>

          {/* Pin Code with Auto-Load */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <CInputGroup>
                <CFormFloating>
                  <CFormInput
                    type="text"
                    id="pinCode"
                    name="pinCode"
                    placeholder="Pin Code"
                    value={formData.pinCode}
                    onChange={handleChange}
                    invalid={!!errors.pinCode}
                    maxLength="6"
                  />
                  <CFormLabel htmlFor="pinCode">Pin Code (6 digits) *</CFormLabel>
                </CFormFloating>
                <CButton
                  color="primary"
                  onClick={loadAddressFromPin}
                  disabled={loadingAddress || !formData.pinCode}
                  variant="outline"
                >
                  {loadingAddress ? <CSpinner size="sm" /> : <CIcon icon={cilSearch} />}
                </CButton>
              </CInputGroup>
              {errors.pinCode && <small className="text-danger d-block mt-1">{errors.pinCode}</small>}
            </div>
          </div>

          {/* City, Taluka, District, State */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="taluka"
                  name="taluka"
                  placeholder="Taluka"
                  value={formData.taluka}
                  onChange={handleChange}
                  invalid={!!errors.taluka}
                />
                <CFormLabel htmlFor="taluka">Taluka *</CFormLabel>
                {errors.taluka && <small className="text-danger">{errors.taluka}</small>}
              </CFormFloating>
            </div>
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="district"
                  name="district"
                  placeholder="District"
                  value={formData.district}
                  onChange={handleChange}
                  invalid={!!errors.district}
                />
                <CFormLabel htmlFor="district">District *</CFormLabel>
                {errors.district && <small className="text-danger">{errors.district}</small>}
              </CFormFloating>
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="state"
                  name="state"
                  placeholder="State"
                  value={formData.state}
                  onChange={handleChange}
                  invalid={!!errors.state}
                />
                <CFormLabel htmlFor="state">State *</CFormLabel>
                {errors.state && <small className="text-danger">{errors.state}</small>}
              </CFormFloating>
            </div>
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="text"
                  id="city"
                  name="city"
                  placeholder="City"
                  value={formData.city}
                  onChange={handleChange}
                />
                <CFormLabel htmlFor="city">City</CFormLabel>
              </CFormFloating>
            </div>
          </div>

          {/* Password */}
          <div className="row">
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  invalid={!!errors.password}
                />
                <CFormLabel htmlFor="password">Password (min 6 chars) *</CFormLabel>
                {errors.password && <small className="text-danger">{errors.password}</small>}
              </CFormFloating>
            </div>
            <div className="col-md-6 mb-3">
              <CFormFloating>
                <CFormInput
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  invalid={!!errors.confirmPassword}
                />
                <CFormLabel htmlFor="confirmPassword">Confirm Password *</CFormLabel>
                {errors.confirmPassword && <small className="text-danger">{errors.confirmPassword}</small>}
              </CFormFloating>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="d-flex gap-2 justify-content-end mt-4">
            <CButton color="secondary" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </CButton>
            <CButton color="success" type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <CSpinner size="sm" className="me-2" />
                  Creating...
                </>
              ) : (
                <>
                  <CIcon icon={cilSave} className="me-2" />
                  Create User
                </>
              )}
            </CButton>
          </div>
        </CForm>
      </CModalBody>
    </CModal>
  )
}

export default CreateMemberUser

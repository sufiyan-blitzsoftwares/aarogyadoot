// import React, { useEffect, useState } from 'react'
// import axios from 'axios'
// import CIcon from '@coreui/icons-react'
// import Cookies from 'js-cookie'

// import {
//     CAlert,
//     CButton,
//     CForm,
//     CFormCheck,
//     CFormFloating,
//     CFormInput,
//     CFormLabel,
//     CFormSelect,
//     CInputGroup,
//     CInputGroupText,
//     CSpinner,
// } from '@coreui/react'
// import { cilSave, cilSearch, cilUserPlus } from '@coreui/icons'

// export default function UserFields({ initialData, onSave }) {
//     const [initialDataUpdated, setInitialDataUpdated] = useState({});
//     useEffect(() => {
//         if (initialData?.user_id) {
//             axios
//                 .get(`${import.meta.env.VITE_API_URL}register-member.php?user_id=${initialData.user_id}`)
//                 .then((response) => {
//                     setInitialDataUpdated(response.data)
//                     let userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
//                     userInfo.extraDetails = response.data
//                     localStorage.setItem("userInfo", JSON.stringify(userInfo));
//                 })
//                 .catch((error) => console.error('Error fetching counts:', error))
//         }
//     }, [])

//     const [loadingAddress, setLoadingAddress] = useState(false);
//     const loadAddressFromPin = () => {
//         if (formData.pinCode) {
//             setLoadingAddress(true);
//             axios
//                 .get(`https://api.postalpincode.in/pincode/${formData.pinCode}`)
//                 .then((response) => {
//                     const postOffices = response.data[0].PostOffice;
//                     if (postOffices.length > 0) {
//                         const addressDetails = postOffices[0];

//                         setFormData({
//                             ...formData,
//                             addressLine2: addressDetails.Name,
//                             taluka: addressDetails.Block,
//                             district: addressDetails.District,
//                             city: addressDetails.Region,
//                             state: addressDetails.State
//                         });
//                     } else {
//                         console.error('No post office data found.');
//                     }
//                     setLoadingAddress(false);
//                 })
//                 .catch((error) => {
//                     setLoadingAddress(false);
//                     console.error('Error fetching pincode details:', error);
//                 });
//         }
//     }

//     const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');

//     const [formData, setFormData] = useState({
//         firstName: '',
//         middleName: '',
//         lastName: '',
//         mobileNumber: '',
//         email: '',
//         aarogyadootIdNumber: '', 
//         addressLine1: '',
//         addressLine2: '',
//         taluka: '',
//         district: '',
//         pinCode: '',
//         city: '',
//         state: '',
//         password: '',
//         confirmPassword: '',
//     })

//     const [errors, setErrors] = useState({})
//     const [errorMessage, setErrorMessage] = useState('')

//     const handleChange = (e) => {
//         setFormData({ ...formData, [e.target.name]: e.target.value })
//     }

//     const validate = () => {
//         let formErrors = {}
//         let requiredFields = [
//             'firstName',
//             'lastName',
//             'mobileNumber',
//             'email',
//             'addressLine1',
//             'taluka',
//             'district',
//             'pinCode',
//             'city',
//             'state',
//         ]

//         if (Object.keys(initialDataUpdated).length === 0) {
//             requiredFields.push('password')
//         }

//         requiredFields.forEach((field) => {
//             if (!formData[field]) {
//                 formErrors[field] = 'This field is required'
//             }
//         })
//         if (formData.password !== formData.confirmPassword) {
//             formErrors.confirmPassword = 'Passwords do not match'
//         }
//         setErrors(formErrors)
//         return Object.keys(formErrors).length === 0
//     }

//     const [isSubmit, setIsSubmit] = useState(false)

//     const handleFileChange = (e, fieldName) => {
//         const file = e.target.files[0]
//         setFormData((prevState) => ({ ...prevState, [fieldName]: file }))
//     }

//     const handleSubmit = (e) => {
//         e.preventDefault()
//         setIsSubmit(true)
//         if (validate()) {
//             const url = Object.keys(initialDataUpdated).length > 0
//                 ? `${import.meta.env.VITE_API_URL}edit-member.php`
//                 : `${import.meta.env.VITE_API_URL}register-member.php`

//             const formDataToSend = new FormData()
//             Object.keys(formData).forEach((key) => {
//                 formDataToSend.append(key, formData[key])
//             })

//             axios
//                 .post(url, formDataToSend, { headers: { 'Content-Type': 'multipart/form-data' } })
//                 .then((response) => {
//                     setErrorMessage('')

//                     if (response.data.status === 'success') {
//                         if (Object.keys(initialDataUpdated).length > 0) {
//                             onSave(response.data.user)
//                             let userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
//                             userInfo.extraDetails = response.data.extraDetails
//                             localStorage.setItem("userInfo", JSON.stringify(userInfo));
//                         } else {
//                             if (!userInfo.userRole) {
//                                 alert('Member successfully added!')
//                                 window.location.href = '/'
//                             } else {
//                                 onSave(response.data.vendor)
//                             }
//                         }
//                     } else {
//                         setErrorMessage(response.data.message)
//                     }
//                     setIsSubmit(false)
//                 })
//                 .catch(() => {
//                     setIsSubmit(false)
//                     setErrorMessage('Failed to save user')
//                 })
//         } else {
//             setIsSubmit(false)
//         }
//     }

//     useEffect(() => {
//         if (Object.keys(initialDataUpdated).length > 0) {
//             setFormData({
//                 ...initialDataUpdated,
//                 confirmPassword: initialDataUpdated.password,
//             })
//         }
//     }, [initialDataUpdated])

//     const attachments = {
//         'Adhar Card Front': 'adharCardFrontAttachment',
//         'Adhar Card Back': 'adharCardBackAttachment',
//         'Ration Card': 'rationCardAttachment',
//         'Users Profile Picture': 'profilePicture',
//         'Doctor Prescription': 'doctorPrescription',
//         'Blood Test Report / Urine Report': 'bloodReport',
//         'X-ray': 'xray',
//         Sonography: 'sonography',
//         MRI: 'mri',
//         'Hospital Bill 1': 'hospitalBill1',
//         'Hospital Bill 2': 'hospitalBill2',
//         'Hospital Bill 3': 'hospitalBill3',
//     }

//     return (
//         <CForm onSubmit={handleSubmit}>
//             {Object.keys(initialDataUpdated).length > 0 && <h5>Basic Info</h5>}

//             <div className="row">
//                 <div className="col-lg-4 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             name="firstName"
//                             id="floatingFirstName"
//                             placeholder="First Name"
//                             onChange={handleChange}
//                             value={formData.firstName || ''}
//                             invalid={!!errors.firstName}
//                         />
//                         <CFormLabel htmlFor="floatingFirstName">First Name</CFormLabel>
//                     </CFormFloating>
//                 </div>
//                 <div className="col-lg-4 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             name="middleName"
//                             id="floatingMiddleName"
//                             placeholder="Middle Name"
//                             value={formData.middleName || ''}
//                             onChange={handleChange}
//                         />
//                         <CFormLabel htmlFor="floatingMiddleName">Middle Name</CFormLabel>
//                     </CFormFloating>
//                 </div>
//                 <div className="col-lg-4 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             name="lastName"
//                             id="floatingLastName"
//                             placeholder="Last Name"
//                             onChange={handleChange}
//                             value={formData.lastName || ''}
//                             invalid={!!errors.lastName}
//                         />
//                         <CFormLabel htmlFor="floatingLastName">Last Name</CFormLabel>
//                     </CFormFloating>
//                 </div>
//             </div>

//             <CFormFloating className="mb-3">
//                 <CFormInput
//                     name="mobileNumber"
//                     id="floatingMobileNumber"
//                     placeholder="Mobile Number"
//                     maxLength={10}
//                     onChange={handleChange}
//                     value={formData.mobileNumber || ''}
//                     invalid={!!errors.mobileNumber}
//                 />
//                 <CFormLabel htmlFor="floatingMobileNumber">Mobile Number</CFormLabel>
//             </CFormFloating>
//             <CFormFloating className="mb-3">
//                 <CFormInput
//                     type="email"
//                     name="email"
//                     id="floatingEmail"
//                     placeholder="Email"
//                     onChange={handleChange}
//                     value={formData.email || ''}
//                     invalid={!!errors.email}
//                 />
//                 <CFormLabel htmlFor="floatingEmail">Email</CFormLabel>
//             </CFormFloating>

//             <CFormFloating className="mb-3" style={{ display: 'none' }}>
//                 <CFormInput
//                     type="text"
//                     name="aarogyadootIdNumber"
//                     id="floatingAarogyadootIdNumber"
//                     placeholder="Aarogyadoot ID Number"
//                     onChange={handleChange}
//                     value={formData.aarogyadootIdNumber || ''}
//                     invalid={!!errors.aarogyadootIdNumber}
//                 />
//                 <CFormLabel htmlFor="floatingAarogyadootIdNumber">Aarogyadoot ID Number</CFormLabel>
//             </CFormFloating>

//             <div className="row">
//                 <div className="col-lg-12 col-12 mb-3">
//                     <CInputGroup className="mb-3">
//                         <CFormFloating>
//                             <CFormInput
//                                 autoComplete='password'
//                                 name="pinCode"
//                                 id="floatingPinCode"
//                                 placeholder="Pin Code"
//                                 onChange={handleChange}
//                                 value={formData.pinCode || ''}
//                                 invalid={!!errors.pinCode}
//                             />
//                             <CFormLabel htmlFor="floatingPinCode">Pin Code</CFormLabel>
//                         </CFormFloating>
//                         <CInputGroupText id="basic-addon1"><a onClick={loadAddressFromPin} className={`btn btn-secondary ${loadingAddress && 'disabled'}`}><CIcon icon={cilSearch} /> {loadingAddress ? "Loading..." : "Search"} </a></CInputGroupText>
//                     </CInputGroup>
//                 </div>
//             </div>
//             <div className="row">
//                 <div className="col-lg-6 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             autoComplete='password'
//                             name="addressLine1"
//                             id="floatingAddressLine1"
//                             placeholder="Address Line 1"
//                             onChange={handleChange}
//                             value={formData.addressLine1 || ''}
//                             invalid={!!errors.addressLine1}
//                         />
//                         <CFormLabel htmlFor="floatingAddressLine1">Address Line 1</CFormLabel>
//                     </CFormFloating>
//                 </div>
//                 <div className="col-lg-6 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             autoComplete='password'
//                             name="addressLine2"
//                             id="floatingAddressLine2"
//                             placeholder="Address Line 2"
//                             value={formData.addressLine2 || ''}
//                             onChange={handleChange}
//                         />
//                         <CFormLabel htmlFor="floatingAddressLine2">Address Line 2</CFormLabel>
//                     </CFormFloating>
//                 </div>
//             </div>
//             <div className="row">
//                 <div className="col-lg-6 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             autoComplete='password'
//                             name="taluka"
//                             id="floatingTaluka"
//                             placeholder="Taluka"
//                             onChange={handleChange}
//                             value={formData.taluka || ''}
//                             invalid={!!errors.taluka}
//                         />
//                         <CFormLabel htmlFor="floatingTaluka">Taluka</CFormLabel>
//                     </CFormFloating>
//                 </div>
//                 <div className="col-lg-6 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             autoComplete='password'
//                             name="district"
//                             id="floatingDistrict"
//                             placeholder="District"
//                             onChange={handleChange}
//                             value={formData.district || ''}
//                             invalid={!!errors.district}
//                         />
//                         <CFormLabel htmlFor="floatingDistrict">District</CFormLabel>
//                     </CFormFloating>
//                 </div>
//             </div>
//             <div className="row">
//                 <div className="col-lg-6 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             autoComplete='password'
//                             name="district"
//                             id="floatingDistrict"
//                             placeholder="District"
//                             onChange={handleChange}
//                             value={formData.district || ''}
//                             invalid={!!errors.district}
//                         />
//                         <CFormLabel htmlFor="floatingDistrict">City</CFormLabel>
//                     </CFormFloating>
//                 </div>
//                 <div className="col-lg-6 col-12 mb-3">
//                     <CFormFloating>
//                         <CFormInput
//                             autoComplete='password'
//                             name="state"
//                             id="floatingState"
//                             placeholder="State"
//                             onChange={handleChange}
//                             value={formData.state || ''}
//                             invalid={!!errors.state}
//                         />
//                         <CFormLabel htmlFor="floatingState">State</CFormLabel>
//                     </CFormFloating>
//                 </div>
//             </div>
//             {Object.keys(initialDataUpdated).length > 0 && (
//                 <div style={{ display: userInfo.userRole == 'admin' ? "" : "none" }} className="row mb-4">
//                     <div className='col-lg-3 col-12 '>
//                         <h6>Subscription Type:</h6>
//                     </div>
//                     <div className='col-lg-9 col-12 '>
//                         <div className='btn-group col-12'>
//                             <CFormCheck
//                                 button={{ color: 'warning', variant: 'outline' }}
//                                 type="radio"
//                                 id={`subscriptionType_golden`}
//                                 name={`subscriptionType`}
//                                 value="Golden"
//                                 label="Golden"
//                                 onChange={handleChange}
//                                 checked={formData.subscriptionType === 'Golden'}
//                             />
//                             <CFormCheck
//                                 button={{ color: 'dark', variant: 'outline' }}
//                                 type="radio"
//                                 id={`subscriptionType_silver`}
//                                 name={`subscriptionType`}
//                                 value="Silver"
//                                 label="Silver"
//                                 onChange={handleChange}
//                                 checked={formData.subscriptionType === 'Silver'}
//                             />
//                         </div>
//                     </div>
//                 </div>
//             )}
//             {/* Additional Info */}
//             {Object.keys(initialDataUpdated).length > 0 && (
//                 <>
//                     <h5>Additional Info</h5>
//                     <div className="row">
//                         <div className="col-lg-6 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormInput
//                                     name="fatherName"
//                                     id="floatingFatherName"
//                                     placeholder="Father Name"
//                                     onChange={handleChange}
//                                     value={formData.fatherName || ''}
//                                 />
//                                 <CFormLabel htmlFor="floatingFatherName">Father Name</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                         <div className="col-lg-6 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormInput
//                                     name="motherName"
//                                     id="floatingMotherName"
//                                     placeholder="Mother Name"
//                                     onChange={handleChange}
//                                     value={formData.motherName || ''}
//                                 />
//                                 <CFormLabel htmlFor="floatingMotherName">Mother Name</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                         <div className="col-lg-6 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormInput
//                                     name="wifeName"
//                                     id="floatingwifeName"
//                                     placeholder="Wife Name"
//                                     onChange={handleChange}
//                                     value={formData.wifeName || ''}
//                                 />
//                                 <CFormLabel htmlFor="floatingMotherName">Wife Name</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                     </div>
//                     <div className="row">
//                         <div className="col-lg-4 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormSelect
//                                     name="brotherCount"
//                                     id="floatingBrotherCount"
//                                     onChange={(e) => {
//                                         handleChange(e)
//                                     }}
//                                     value={formData.brotherCount || 0}
//                                 >
//                                     <option value="0">0</option>
//                                     <option value="1">1</option>
//                                     <option value="2">2</option>
//                                     <option value="3">3</option>
//                                     <option value="4">4</option>
//                                     <option value="5">5</option>
//                                 </CFormSelect>
//                                 <CFormLabel htmlFor="floatingBrotherCount">Number of Brothers</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                         {formData.brotherCount > 0 && (
//                             <div className="col-lg-8 col-12 mb-3">
//                                 <CFormFloating>
//                                     <CFormInput
//                                         name="brotherDetails"
//                                         id="floatingBrotherDetails"
//                                         placeholder="Brother Details"
//                                         onChange={handleChange}
//                                         value={formData.brotherDetails || ''}
//                                     />
//                                     <CFormLabel htmlFor="floatingBrotherDetails">Brother Details</CFormLabel>
//                                 </CFormFloating>
//                             </div>
//                         )}
//                     </div>

//                     <div className="row">
//                         <div className="col-lg-4 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormSelect
//                                     name="sisterCount"
//                                     id="floatingSisterCount"
//                                     onChange={(e) => {
//                                         handleChange(e)
//                                     }}
//                                     value={formData.sisterCount || 0}
//                                 >
//                                     <option value="0">0</option>
//                                     <option value="1">1</option>
//                                     <option value="2">2</option>
//                                     <option value="3">3</option>
//                                     <option value="4">4</option>
//                                     <option value="5">5</option>
//                                 </CFormSelect>
//                                 <CFormLabel htmlFor="floatingSisterCount">Number of Sisters</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                         {formData.sisterCount > 0 && (
//                             <div className="col-lg-8 col-12 mb-3">
//                                 <CFormFloating>
//                                     <CFormInput
//                                         name="sisterDetails"
//                                         id="floatingSisterDetails"
//                                         placeholder="Sister Details"
//                                         onChange={handleChange}
//                                         value={formData.sisterDetails || ''}
//                                     />
//                                     <CFormLabel htmlFor="floatingSisterDetails">Sister Details</CFormLabel>
//                                 </CFormFloating>
//                             </div>
//                         )}
//                     </div>

//                     <div className="row">
//                         <div className="col-lg-4 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormSelect
//                                     name="childCount"
//                                     id="floatingChildCount"
//                                     onChange={(e) => {
//                                         handleChange(e)
//                                     }}
//                                     value={formData.childCount || 0}
//                                 >
//                                     <option value="0">0</option>
//                                     <option value="1">1</option>
//                                     <option value="2">2</option>
//                                     <option value="3">3</option>
//                                     <option value="4">4</option>
//                                     <option value="5">5</option>
//                                 </CFormSelect>
//                                 <CFormLabel htmlFor="floatingChildCount">Number of Children</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                         {formData.childCount > 0 && (
//                             <div className="col-lg-8 col-12 mb-3">
//                                 <CFormFloating>
//                                     <CFormInput
//                                         name="childDetails"
//                                         id="floatingChildDetails"
//                                         placeholder="Child Details"
//                                         onChange={handleChange}
//                                         value={formData.childDetails || ''}
//                                     />
//                                     <CFormLabel htmlFor="floatingChildDetails">Child Details</CFormLabel>
//                                 </CFormFloating>
//                             </div>
//                         )}
//                     </div>

//                     <div className="row">
//                         <div className="col-lg-6 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormInput
//                                     name="grandFather"
//                                     id="floatingGrandFather"
//                                     placeholder="Grandfather Name"
//                                     onChange={handleChange}
//                                     value={formData.grandFather || ''}
//                                 />
//                                 <CFormLabel htmlFor="floatingGrandFather">Grandfather Name</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                         <div className="col-lg-6 col-12 mb-3">
//                             <CFormFloating>
//                                 <CFormInput
//                                     name="grandMother"
//                                     id="floatingGrandMother"
//                                     placeholder="Grandmother Name"
//                                     onChange={handleChange}
//                                     value={formData.grandMother || ''}
//                                 />
//                                 <CFormLabel htmlFor="floatingGrandMother">Grandmother Name</CFormLabel>
//                             </CFormFloating>
//                         </div>
//                     </div>
//                 </>
//             )}
//             {/* Medical History */}
//             {Object.keys(initialDataUpdated).length > 0 && (
//                 <>
//                     <h5>Medical History</h5>
//                     {/* Diabetes Section */}
//                     <div className="row">
//                         <h6>Any Family Members Have Sugar Diabetes?</h6>
//                         {['Father', 'Mother', 'Wife', 'Brother', 'Sister', 'Child'].map((relation) => (
//                             <div key={`diabetes-${relation}`} className="row">
//                                 <div className="col-lg-4 col-6 mb-3">
//                                     <span className="me-3">{relation}:</span>
//                                 </div>
//                                 <div className="col-lg-4 col-6 mb-3">
//                                     <CFormCheck
//                                         inline
//                                         type="radio"
//                                         name={`${relation.toLowerCase()}Diabetes`}
//                                         id={`${relation.toLowerCase()}DiabetesYes`}
//                                         value="Yes"
//                                         label="Yes"
//                                         onChange={handleChange}
//                                         checked={formData[`${relation.toLowerCase()}Diabetes`] === 'Yes'}
//                                     />
//                                     <CFormCheck
//                                         inline
//                                         type="radio"
//                                         name={`${relation.toLowerCase()}Diabetes`}
//                                         id={`${relation.toLowerCase()}DiabetesNo`}
//                                         value="No"
//                                         label="No"
//                                         onChange={handleChange}
//                                         checked={formData[`${relation.toLowerCase()}Diabetes`] === 'No'}
//                                     />
//                                 </div>
//                             </div>
//                         ))}
//                     </div>

//                     {/* Thyroid Section */}
//                     <div className="mb-4">
//                         <h6>Any Family Members Have Thyroid?</h6>
//                         {['Father', 'Mother', 'Wife', 'Brother', 'Sister', 'Child'].map((relation) => (
//                             <div key={`thyroid-${relation}`} className="row">
//                                 <div className="col-lg-4 col-6 mb-3">
//                                     <span className="me-3">{relation}:</span>
//                                 </div>
//                                 <div className="col-lg-4 col-6 mb-3">
//                                     <CFormCheck
//                                         inline
//                                         type="radio"
//                                         name={`${relation.toLowerCase()}Thyroid`}
//                                         id={`${relation.toLowerCase()}ThyroidYes`}
//                                         value="Yes"
//                                         label="Yes"
//                                         onChange={handleChange}
//                                         checked={formData[`${relation.toLowerCase()}Thyroid`] === 'Yes'}
//                                     />
//                                     <CFormCheck
//                                         inline
//                                         type="radio"
//                                         name={`${relation.toLowerCase()}Thyroid`}
//                                         id={`${relation.toLowerCase()}ThyroidNo`}
//                                         value="No"
//                                         label="No"
//                                         onChange={handleChange}
//                                         checked={formData[`${relation.toLowerCase()}Thyroid`] === 'No'}
//                                     />
//                                 </div>
//                             </div>
//                         ))}
//                     </div>
//                 </>
//             )}

//             {/* Scan document and upload patient History  */}
//             {Object.keys(initialDataUpdated).length > 0 && (
//                 <div className="mb-4">
//                     <h5>Scan document and upload patient History</h5>
//                     <small className="badge bg-danger">Upload less than 2 MB</small>
//                     <br />
//                     {Object.entries(attachments).map(([label, key], index) => (
//                         <div key={index} className="row">
//                             <CFormLabel htmlFor={`attachment-${key}`}>{label} Attachment</CFormLabel>
//                             <div className="row">
//                                 <div className="col-md-10">
//                                     <CFormInput
//                                         type="file"
//                                         id={`attachment-${key}`}
//                                         name={key}
//                                         onChange={(e) => handleFileChange(e, key)}
//                                     />
//                                 </div>
//                                 <div className="col-md-2">
//                                     {initialDataUpdated[key] && initialDataUpdated[key] !== 'null' && (
//                                         <a href={initialDataUpdated[key]} target="_blank" className="btn-sm btn btn-secondary">
//                                             Download
//                                         </a>
//                                     )}
//                                 </div>
//                             </div>
//                         </div>
//                     ))}
//                 </div>
//             )}

//             {Object.keys(initialDataUpdated).length === 0 && (
//                 <div className="row">
//                     <div className="col-lg-6 col-12 mb-3">
//                         <CFormFloating>
//                             <CFormInput
//                                 type="password"
//                                 name="password"
//                                 id="floatingPassword"
//                                 placeholder="Password"
//                                 onChange={handleChange}
//                                 invalid={!!errors.password}
//                             />
//                             <CFormLabel htmlFor="floatingPassword">Password</CFormLabel>
//                         </CFormFloating>
//                     </div>
//                     <div className="col-lg-6 col-12 mb-3">
//                         <CFormFloating>
//                             <CFormInput
//                                 type="password"
//                                 name="confirmPassword"
//                                 id="floatingConfirmPassword"
//                                 placeholder="Repeat Password"
//                                 onChange={handleChange}
//                                 invalid={!!errors.confirmPassword}
//                             />
//                             <CFormLabel htmlFor="floatingConfirmPassword">Repeat Password</CFormLabel>
//                         </CFormFloating>
//                     </div>
//                 </div>
//             )}
//             <div className="d-grid">
//                 {errorMessage && <CAlert color="danger">{errorMessage}</CAlert>}

//                 {Object.keys(initialDataUpdated).length === 0 ? (
//                     <CButton disabled={isSubmit ? true : false} color="primary" type="submit">
//                         <CIcon icon={cilSave} /> Create Account{' '}
//                         {isSubmit && <CSpinner size="sm" color="default" variant="grow" />}
//                     </CButton>
//                 ) : (
//                     <CButton disabled={isSubmit ? true : false} color="warning" type="submit">
//                         <CIcon icon={cilSave} /> Update Account{' '}
//                         {isSubmit && <CSpinner size="sm" color="default" variant="grow" />}
//                     </CButton>
//                 )}
//             </div>
//         </CForm>
//     )
// }
import React, { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import CIcon from '@coreui/icons-react'
import Cookies from 'js-cookie'
import RazorpayButton from '../components/RazorpayPayment/RazorpayButton'

import {
    CAlert,
    CButton,
    CForm,
    CFormCheck,
    CFormFloating,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CInputGroup,
    CInputGroupText,
    CSpinner,
} from '@coreui/react'
import { cilSave, cilSearch, cilUserPlus } from '@coreui/icons'

export default function UserFields({ initialData, onSave }) {
    const [initialDataUpdated, setInitialDataUpdated] = useState({});
    useEffect(() => {
        if (initialData?.user_id) {
            axios
                .get(`${import.meta.env.VITE_API_URL}register-member.php?user_id=${initialData.user_id}`)
                .then((response) => {
                    setInitialDataUpdated(response.data)
                    let userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
                    userInfo.extraDetails = response.data
                    localStorage.setItem("userInfo", JSON.stringify(userInfo));
                })
                .catch((error) => console.error('Error fetching counts:', error))
        }
    }, [])

    const [loadingAddress, setLoadingAddress] = useState(false);
    const loadAddressFromPin = () => {
        if (formData.pinCode) {
            setLoadingAddress(true);
            axios
                .get(`https://api.postalpincode.in/pincode/${formData.pinCode}`)
                .then((response) => {
                    const postOffices = response.data[0].PostOffice;
                    if (postOffices && postOffices.length > 0) {
                        const addressDetails = postOffices[0];

                        setFormData({
                            ...formData,
                            taluka: addressDetails.Block,
                            district: addressDetails.District,
                            city: addressDetails.District || addressDetails.Block,
                            state: addressDetails.State
                        });
                    } else {
                        console.error('No post office data found.');
                    }
                    setLoadingAddress(false);
                })
                .catch((error) => {
                    setLoadingAddress(false);
                    console.error('Error fetching pincode details:', error);
                });
        }
    }

    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        mobileNumber: '',
        email: '',
        aarogyadootIdNumber: '', 
        addressLine1: '',
        taluka: '',
        district: '',
        city: '',
        pinCode: '',
        state: '',
        password: '',
        confirmPassword: '',
        // new payment receipt file
        paymentReceipt: null,
        paymentStatus: '',
        paymentScreenshot: null,
    })

    const [errors, setErrors] = useState({})
    const [errorMessage, setErrorMessage] = useState('')
    const [pendingPaymentMember, setPendingPaymentMember] = useState(null)
    const [paymentCompleted, setPaymentCompleted] = useState(false)

    const fileInputRefs = useRef({})

    const handleChange = (e) => {
        const { name, value, files } = e.target
        if (files) {
            setFormData({ ...formData, [name]: files[0] })
        } else {
            setFormData({ ...formData, [name]: value })
        }
    }
    const validate = () => {
        let formErrors = {}
        let requiredFields = [
            'firstName',
            'lastName',
            'mobileNumber',
            // 'email',
            'addressLine1',
            'taluka',
            'district',
            'pinCode',
            'state',
        ]

        if (Object.keys(initialDataUpdated).length === 0) {
            requiredFields.push('password')
        }

        requiredFields.forEach((field) => {
            if (!formData[field]) {
                formErrors[field] = 'This field is required'
            }
        })
        if (formData.password !== formData.confirmPassword) {
            formErrors.confirmPassword = 'Passwords do not match'
        }
        setErrors(formErrors)
        return Object.keys(formErrors).length === 0
    }

    const [isSubmit, setIsSubmit] = useState(false)

    const handleFileChange = (e, fieldName) => {
        const file = e.target.files[0]
        setFormData((prevState) => ({ ...prevState, [fieldName]: file }))
    }

    const removeUploadedFile = (fieldName) => {
        setFormData((prev) => ({ ...prev, [fieldName]: null }))
        // reset input value
        if (fileInputRefs.current[fieldName]) {
            fileInputRefs.current[fieldName].value = ''
        }
    }

    const buildPaidRegistrationFormData = (payment) => {
        const formDataToSend = new FormData()
        Object.keys(formData).forEach((key) => {
            if (formData[key] !== null && formData[key] !== undefined) {
                formDataToSend.append(key, formData[key])
            }
        })

        formDataToSend.set('paymentStatus', 'Paid')
        formDataToSend.set('razorpay_order_id', payment.orderId || '')
        formDataToSend.set('razorpay_payment_id', payment.paymentId || '')
        formDataToSend.set('razorpay_signature', payment.signature || '')
        formDataToSend.set('razorpay_amount', payment.amount || '')
        const localPaymentDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 19)
            .replace('T', ' ')
        formDataToSend.set('razorpay_payment_date', payment.paymentDate || localPaymentDate)

        return formDataToSend
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        setIsSubmit(true)
        
        console.log('📋 Form Data before submit:', {
            firstName: formData.firstName,
            paymentReceipt: formData.paymentReceipt ? formData.paymentReceipt.name : 'null',
            hasFile: formData.paymentReceipt !== null
        })
        
        if (validate()) {
            if (Object.keys(initialDataUpdated).length === 0) {
                setErrorMessage('Please complete Razorpay payment to create your member account.')
                setIsSubmit(false)
                return
            }

            const url = Object.keys(initialDataUpdated).length > 0
                ? `${import.meta.env.VITE_API_URL}edit-member.php`
                : `${import.meta.env.VITE_API_URL}register-member.php`

            const formDataToSend = new FormData()
            Object.keys(formData).forEach((key) => {
                // Only append non-null values
                if (formData[key] !== null && formData[key] !== undefined) {
                    formDataToSend.append(key, formData[key])
                }
            })
            
            console.log('📤 Sending form data with keys:', Array.from(formDataToSend.keys()))
            console.log('📦 Payment receipt included:', formDataToSend.has('paymentReceipt'))

            axios
                .post(url, formDataToSend, { headers: { 'Content-Type': 'multipart/form-data' } })
                .then((response) => {
                    console.log('✅ Response received:', response.data)
                    setErrorMessage('')
                    setIsSubmit(false)

                    if (response.data.status === 'success') {
                        console.log('✅ Member registration successful!', response.data)
                        
                        setErrors({})

                        if (Object.keys(initialDataUpdated).length === 0) {
                            setPendingPaymentMember({
                                ...(response.data.user || {}),
                                firstName: formData.firstName,
                                lastName: formData.lastName,
                                email: formData.email,
                                mobileNumber: formData.mobileNumber,
                                response: response.data,
                            })
                        } else if (onSave) {
                            console.log('Calling onSave callback')
                            onSave(response.data.user || response.data.vendor)
                            let userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
                            userInfo.extraDetails = response.data.extraDetails
                            localStorage.setItem("userInfo", JSON.stringify(userInfo));
                        } else {
                            alert('Member successfully added!')
                            window.location.href = '/'
                        }
                    } else {
                        const errorMsg = response.data.message || 'Member registration failed. Please check your details.'
                        setErrorMessage(errorMsg)
                        console.error('API Error:', errorMsg, response.data)
                    }
                })
                .catch((err) => {
                    setIsSubmit(false)
                    const errorMsg = err.response?.data?.message || err.message || 'Failed to save user'
                    setErrorMessage(errorMsg)
                    console.error('Save failed:', err.response?.data || err.message)
                })
        } else {
            setIsSubmit(false)
        }
    }

    const handleBeforePayment = () => {
        setErrorMessage('')
        const valid = validate()
        if (!valid) {
            setErrorMessage('Please complete the required fields before payment.')
        }
        return valid
    }

    const handlePaymentSuccess = (payment) => {
        setIsSubmit(true)
        setErrorMessage('')

        axios
            .post(`${import.meta.env.VITE_API_URL}register-member.php`, buildPaidRegistrationFormData(payment), {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            .then((response) => {
                if (response.data.status !== 'success') {
                    throw new Error(response.data.message || 'Payment succeeded, but member registration failed.')
                }

                setPendingPaymentMember({ response: response.data })
                setPaymentCompleted(true)
                setFormData((prev) => ({ ...prev, paymentStatus: 'Paid' }))

                if (onSave) {
                    onSave({
                        ...(response.data.user || {}),
                        payment,
                        paymentStatus: 'Paid',
                    })
                }
            })
            .catch((err) => {
                const errorMsg =
                    err.response?.data?.message ||
                    err.message ||
                    'Payment succeeded, but member account creation failed. Please contact support.'
                setErrorMessage(errorMsg)
            })
            .finally(() => setIsSubmit(false))
    }

    useEffect(() => {
        if (Object.keys(initialDataUpdated).length > 0) {
            setFormData({
                ...initialDataUpdated,
                confirmPassword: initialDataUpdated.password,
            })
        }
    }, [initialDataUpdated])

    const attachments = {
        'Adhar Card Front': 'adharCardFrontAttachment',
        'Adhar Card Back': 'adharCardBackAttachment',
        'Ration Card': 'rationCardAttachment',
        'Users Profile Picture': 'profilePicture',
        'Doctor Prescription': 'doctorPrescription',
        'Blood Test Report / Urine Report': 'bloodReport',
        'X-ray': 'xray',
        Sonography: 'sonography',
        MRI: 'mri',
        'Hospital Bill 1': 'hospitalBill1',
        'Hospital Bill 2': 'hospitalBill2',
        'Hospital Bill 3': 'hospitalBill3',
    }

    return (
        <CForm onSubmit={handleSubmit}>
            {Object.keys(initialDataUpdated).length > 0 && <h5>Basic Info</h5>}

            <div className="row">
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="firstName"
                            id="floatingFirstName"
                            placeholder="First Name"
                            onChange={handleChange}
                            value={formData.firstName || ''}
                            invalid={!!errors.firstName}
                        />
                        <CFormLabel htmlFor="floatingFirstName">First Name</CFormLabel>
                    </CFormFloating>
                </div>

                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="lastName"
                            id="floatingLastName"
                            placeholder="Last Name"
                            onChange={handleChange}
                            value={formData.lastName || ''}
                            invalid={!!errors.lastName}
                        />
                        <CFormLabel htmlFor="floatingLastName">Last Name</CFormLabel>
                    </CFormFloating>
                </div>
            </div>

            <div className="row">
                <div className="col-lg-6 col-md-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="mobileNumber"
                            id="floatingMobileNumber"
                            placeholder="Mobile Number"
                            maxLength={10}
                            onChange={handleChange}
                            value={formData.mobileNumber || ''}
                            invalid={!!errors.mobileNumber}
                        />
                        <CFormLabel htmlFor="floatingMobileNumber">
                            Mobile Number
                        </CFormLabel>
                    </CFormFloating>
                </div>

                <div className="col-lg-6 col-md-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            type="email"
                            name="email"
                            id="floatingEmail"
                            placeholder="Email"
                            onChange={handleChange}
                            value={formData.email || ''}
                            invalid={!!errors.email}
                        />
                        <CFormLabel htmlFor="floatingEmail">
                            Email
                        </CFormLabel>
                    </CFormFloating>
                </div>
            </div>

            <CFormFloating className="mb-3" style={{ display: 'none' }}>
                <CFormInput
                    type="text"
                    name="aarogyadootIdNumber"
                    id="floatingAarogyadootIdNumber"
                    placeholder="Aarogyadoot ID Number"
                    onChange={handleChange}
                    value={formData.aarogyadootIdNumber || ''}
                    invalid={!!errors.aarogyadootIdNumber}
                />
                <CFormLabel htmlFor="floatingAarogyadootIdNumber">Aarogyadoot ID Number</CFormLabel>
            </CFormFloating>

            <div className="row">
                <div className="col-lg-12 col-12 mb-3">
                    <CInputGroup className="mb-3">
                        <CFormFloating>
                            <CFormInput
                                autoComplete='password'
                                name="pinCode"
                                id="floatingPinCode"
                                placeholder="Pin Code"
                                onChange={handleChange}
                                value={formData.pinCode || ''}
                                invalid={!!errors.pinCode}
                            />
                            <CFormLabel htmlFor="floatingPinCode">Pin Code</CFormLabel>
                        </CFormFloating>
                        <CInputGroupText id="basic-addon1"><a onClick={loadAddressFromPin} className={`btn btn-secondary ${loadingAddress && 'disabled'}`}><CIcon icon={cilSearch} /> {loadingAddress ? "Loading..." : "Search"} </a></CInputGroupText>
                    </CInputGroup>
                </div>
            </div>
            <div className="row">
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            autoComplete='password'
                            name="addressLine1"
                            id="floatingAddressLine1"
                            placeholder="Address Line 1"
                            onChange={handleChange}
                            value={formData.addressLine1 || ''}
                            invalid={!!errors.addressLine1}
                        />
                        <CFormLabel htmlFor="floatingAddressLine1">Address</CFormLabel>
                    </CFormFloating>
                </div>

                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            autoComplete='password'
                            name="taluka"
                            id="floatingTaluka"
                            placeholder="Taluka"
                            onChange={handleChange}
                            value={formData.taluka || ''}
                            invalid={!!errors.taluka}
                        />
                        <CFormLabel htmlFor="floatingTaluka">Taluka/District</CFormLabel>
                    </CFormFloating>
                </div>
            </div>

            <div className="row">
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            autoComplete='password'
                            name="district"
                            id="floatingDistrict"
                            placeholder="District"
                            onChange={handleChange}
                            value={formData.district || ''}
                            invalid={!!errors.district}
                        />
                        <CFormLabel htmlFor="floatingDistrict">City</CFormLabel>
                    </CFormFloating>
                </div>
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            autoComplete='password'
                            name="state"
                            id="floatingState"
                            placeholder="State"
                            onChange={handleChange}
                            value={formData.state || ''}
                            invalid={!!errors.state}
                        />
                        <CFormLabel htmlFor="floatingState">State</CFormLabel>
                    </CFormFloating>
                </div>
            </div>

            {Object.keys(initialDataUpdated).length > 0 && (
                <div style={{ display: userInfo.userRole == 'admin' ? "" : "none" }} className="row mb-4">
                    <div className='col-lg-3 col-12 '>
                        <h6>Subscription Type:</h6>
                    </div>
                    <div className='col-lg-9 col-12 '>
                        <div className='btn-group col-12'>
                            <CFormCheck
                                button={{ color: 'warning', variant: 'outline' }}
                                type="radio"
                                id={`subscriptionType_golden`}
                                name={`subscriptionType`}
                                value="Golden"
                                label="Golden"
                                onChange={handleChange}
                                checked={formData.subscriptionType === 'Golden'}
                            />
                            <CFormCheck
                                button={{ color: 'dark', variant: 'outline' }}
                                type="radio"
                                id={`subscriptionType_silver`}
                                name={`subscriptionType`}
                                value="Silver"
                                label="Silver"
                                onChange={handleChange}
                                checked={formData.subscriptionType === 'Silver'}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* Additional Info (unchanged) */}
            {Object.keys(initialDataUpdated).length > 0 && (
                <>
                    <h5>Additional Info</h5>
                    <div className="row">
                        <div className="col-lg-6 col-12 mb-3">
                            <CFormFloating>
                                <CFormInput
                                    name="fatherName"
                                    id="floatingFatherName"
                                    placeholder="Father Name"
                                    onChange={handleChange}
                                    value={formData.fatherName || ''}
                                />
                                <CFormLabel htmlFor="floatingFatherName">Father Name</CFormLabel>
                            </CFormFloating>
                        </div>
                        <div className="col-lg-6 col-12 mb-3">
                            <CFormFloating>
                                <CFormInput
                                    name="motherName"
                                    id="floatingMotherName"
                                    placeholder="Mother Name"
                                    onChange={handleChange}
                                    value={formData.motherName || ''}
                                />
                                <CFormLabel htmlFor="floatingMotherName">Mother Name</CFormLabel>
                            </CFormFloating>
                        </div>
                        <div className="col-lg-6 col-12 mb-3">
                            <CFormFloating>
                                <CFormInput
                                    name="wifeName"
                                    id="floatingwifeName"
                                    placeholder="Wife Name"
                                    onChange={handleChange}
                                    value={formData.wifeName || ''}
                                />
                                <CFormLabel htmlFor="floatingMotherName">Wife Name</CFormLabel>
                            </CFormFloating>
                        </div>
                    </div>
                    {/* ... rest unchanged ... */}
                </>
            )}

            {/* Scan document and upload patient History  */}
            {Object.keys(initialDataUpdated).length > 0 && (
                <div className="mb-4">
                    <h5>Scan document and upload patient History</h5>
                    <small className="badge bg-danger">Upload less than 2 MB</small>
                    <br />
                    {Object.entries(attachments).map(([label, key], index) => (
                        <div key={index} className="row">
                            <CFormLabel htmlFor={`attachment-${key}`}>{label} Attachment</CFormLabel>
                            <div className="row">
                                <div className="col-md-10">
                                    <CFormInput
                                        type="file"
                                        id={`attachment-${key}`}
                                        name={key}
                                        onChange={(e) => handleFileChange(e, key)}
                                    />
                                </div>
                                <div className="col-md-2">
                                    {initialDataUpdated[key] && initialDataUpdated[key] !== 'null' && (
                                        <a href={initialDataUpdated[key]} target="_blank" className="btn-sm btn btn-secondary">
                                            Download
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {Object.keys(initialDataUpdated).length === 0 && (
                <div className="row">
                    <div className="col-lg-6 col-12 mb-3">
                        <CFormFloating>
                            <CFormInput
                                type="password"
                                name="password"
                                id="floatingPassword"
                                placeholder="Password"
                                onChange={handleChange}
                                invalid={!!errors.password}
                            />
                            <CFormLabel htmlFor="floatingPassword">Password</CFormLabel>
                        </CFormFloating>
                    </div>
                    <div className="col-lg-6 col-12 mb-3">
                        <CFormFloating>
                            <CFormInput
                                type="password"
                                name="confirmPassword"
                                id="floatingConfirmPassword"
                                placeholder="Repeat Password"
                                onChange={handleChange}
                                invalid={!!errors.confirmPassword}
                            />
                            <CFormLabel htmlFor="floatingConfirmPassword">Repeat Password</CFormLabel>
                        </CFormFloating>
                    </div>
                </div>
            )}
            <div className="d-grid">
            {errorMessage && <CAlert color="danger">{errorMessage}</CAlert>}
            {Object.keys(initialDataUpdated).length === 0 && !paymentCompleted && (
                <CAlert color="info" className="mb-3">
                    Complete Razorpay payment to create this member registration and download the PDF receipt.
                </CAlert>
            )}
            {paymentCompleted && (
                <CAlert color="success" className="mb-3">
                    Payment verified successfully. The receipt PDF has been downloaded.
                </CAlert>
            )}
            

                {Object.keys(initialDataUpdated).length === 0 ? (
                    <RazorpayButton
                        userRole="member"
                        firstName={formData.firstName}
                        lastName={formData.lastName}
                        email={formData.email}
                        mobileNumber={formData.mobileNumber}
                        onBeforePayment={handleBeforePayment}
                        onPaymentSuccess={handlePaymentSuccess}
                        onPaymentError={setErrorMessage}
                        disabled={isSubmit || paymentCompleted}
                    />
                ) : (
                    <CButton disabled={isSubmit ? true : false} color="warning" type="submit">
                        <CIcon icon={cilSave} /> Update Account{' '}
                        {isSubmit && <CSpinner size="sm" color="default" variant="grow" />}
                    </CButton>
                )}
            </div>
        </CForm>
    )
}

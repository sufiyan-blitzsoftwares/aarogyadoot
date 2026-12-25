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
//     // const [aarogyadootIdValid, setAarogyadootIdValid] = useState(''); // null, true, or false
// const [aarogyadootIdLoading, setAarogyadootIdLoading] = useState(false);
// const [aarogyadootIdValid, setAarogyadootIdValid] = useState(null);
// const [associatedName, setAssociatedName] = useState('');

// // const validateAarogyadootId = async (id) => {
// //   if (!id || id.trim().length < 6) {
// //     setAarogyadootIdValid(false);
// //     return;
// //   }

// //   setAarogyadootIdLoading(true);
// //   try {
// //     const res = await axios.post(`${import.meta.env.VITE_API_URL}validate-aarogyadoot-id.php`, {
// //       aarogyadootIdNumber: id.trim()
// //     });

// //     setAarogyadootIdValid(res.data.status === 'valid');
// //   } catch (err) {
// //     setAarogyadootIdValid(false);
// //   } finally {
// //     setAarogyadootIdLoading(false);
// //   }
// // };

// const validateAarogyadootId = async (id) => {
//   if (!id || id.trim().length < 6) {
//     setAarogyadootIdValid(false);
//     setAssociatedName('');
//     return;
//   }

//   setAarogyadootIdLoading(true);
//   try {
//     const res = await axios.post(`${import.meta.env.VITE_API_URL}validate-aarogyadoot-id.php`, {
//       aarogyadootIdNumber: id.trim()
//     });

//     if (res.data.status === 'valid') {
//       setAarogyadootIdValid(true);
//       setAssociatedName(res.data.name || '');
//     } else {
//       setAarogyadootIdValid(false);
//       setAssociatedName('');
//     }
//   } catch (err) {
//     setAarogyadootIdValid(false);
//     setAssociatedName('');
//   } finally {
//     setAarogyadootIdLoading(false);
//   }
// };

//     useEffect(() => {
//         if (initialData?.user_id) {
//             axios
//                 .get(`${import.meta.env.VITE_API_URL}get-user.php?user_id=${initialData.user_id}`)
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
//             'aarogyadootCardNumber',
//             // 'aarogyadootidNumber',
//             // 'paymentStatus',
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
//                 ? `${import.meta.env.VITE_API_URL}edit-user.php`
//                 : `${import.meta.env.VITE_API_URL}register-user.php`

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
//                                 alert('User successfully added!')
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

//             <CFormFloating className="mb-3">
//                 <CFormInput
//                     type="text"
//                     name="aarogyadootCardNumber"
//                     id="floatingAarogyadootCardNumber"
//                     placeholder="Aarogyadoot Card Number"
//                     onChange={handleChange}
//                     value={formData.aarogyadootCardNumber || ''}
//                     invalid={!!errors.aarogyadootCardNumber}
//                 />
//                 <CFormLabel htmlFor="floatingAarogyadootCardNumber">Aarogyadoot Card Number</CFormLabel>
//             </CFormFloating>

//             {/* Aarogyadoot ID Number */}
// {/* <CFormFloating className="mb-3">
//   <CFormInput
//     type="text"
//     name="aarogyadootIdNumber"
//     id="floatingAarogyadootIdNumber"
//     placeholder="Aarogyadoot ID Number"
//     onChange={handleChange}
//     value={formData.aarogyadootIdNumber || ''}
//     invalid={!!errors.aarogyadootIdNumber}
//   />
//   <CFormLabel htmlFor="floatingAarogyadootIdNumber">Aarogyadoot Member ID Number</CFormLabel>
// </CFormFloating>  */}

// <CFormFloating className="mb-3">
//   <CFormInput
//     type="text"
//     name="aarogyadootIdNumber"
//     id="floatingAarogyadootIdNumber"
//     placeholder="Aarogyadoot ID Number"
//     value={formData.aarogyadootIdNumber || ''}
//     onChange={(e) => {
//       const value = e.target.value;
//       setFormData({ ...formData, aarogyadootIdNumber: value });
//       validateAarogyadootId(value);
//     }}
//     invalid={!!errors.aarogyadootIdNumber}
//   />
//   <CFormLabel htmlFor="floatingAarogyadootIdNumber">Member ID No.</CFormLabel>
// </CFormFloating>

// {/* Validation below the input box */}
// {aarogyadootIdLoading ? (
//   <small className="text-muted">Checking...</small>
// ) : aarogyadootIdValid === true ? (
//   <>
//     <small className="text-success">✅ Valid ID</small><br />
//     <small className="text-info">Associated with: {associatedName}</small>
//   </>
// ) : aarogyadootIdValid === false ? (
//   <small className="text-danger">❌ Invalid ID</small>
// ) : null}

// {/* Payment Status Dropdown */}
// <CFormFloating className="mb-3">
//   <CFormSelect
//     name="paymentStatus"
//     id="floatingPaymentStatus"
//     value={formData.paymentStatus || ''}
//     onChange={handleChange}
//     aria-label="Payment Status"
//     invalid={!!errors.paymentStatus}
//   >
//     <option value="">Select Status</option>
//     <option value="pending">Pending</option>
//     <option value="paid">Paid</option>
//   </CFormSelect>
//   <CFormLabel htmlFor="floatingPaymentStatus">Payment Status</CFormLabel>
// </CFormFloating>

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
//                         <CFormLabel htmlFor="floatingDistrict">District</CFormLabel>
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
import RazorpayButton from '../components/RazorpayPayment/RazorpayButton'

import {
  CAlert,
  CButton,
  CForm,
  CFormFloating,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CSpinner,
} from '@coreui/react'
import { cilSave, cilSearch } from '@coreui/icons'

export default function UserFields({ initialData, onSave }) {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const isMember = userInfo?.userRole === 'member'

  const memberId = userInfo?.extraDetails?.member_id
  const loggedInMemberCode =
    userInfo?.extraDetails?.aarogyadootIdNumber || (memberId != null ? `Member#${memberId}` : '')
  const loggedInMemberName = [
    userInfo?.extraDetails?.firstName,
    userInfo?.extraDetails?.middleName,
    userInfo?.extraDetails?.lastName,
  ]
    .filter(Boolean)
    .join(' ')
  const [initialDataUpdated, setInitialDataUpdated] = useState({})
  const [loadingAddress, setLoadingAddress] = useState(false)
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmit, setIsSubmit] = useState(false)
  const [paymentScreenshotFile, setPaymentScreenshotFile] = useState(null)
  const fileInputRefs = useRef({})
  const [pendingPaymentUser, setPendingPaymentUser] = useState(null)
  const [paymentCompleted, setPaymentCompleted] = useState(false)
  const [memberLookupLoading, setMemberLookupLoading] = useState(false)
  const [memberLookupValid, setMemberLookupValid] = useState(null)
  const [memberLookupName, setMemberLookupName] = useState('')
  const [memberLookupDesignation, setMemberLookupDesignation] = useState('')
  

  useEffect(() => {
    if (initialData?.user_id) {
      axios
        .get(`${import.meta.env.VITE_API_URL}get-user.php?user_id=${initialData.user_id}`)
        .then((response) => {
          setInitialDataUpdated(response.data)
          let userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
          userInfo.extraDetails = response.data
          localStorage.setItem('userInfo', JSON.stringify(userInfo))
        })
        .catch((error) => console.error('Error fetching user:', error))
    }
  }, [initialData?.user_id])
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    mobileNumber: '',
    email: '',
    aarogyadootCardNumber: '',
    aarogyadootMemberId: '',
    paymentStatus: '',
    paymentScreenshot: null,
    addressLine1: '',
    addressLine2: '',
    taluka: '',
    pinCode: '',
    district: '',
    city: '',
    state: '',
    password: '',
    confirmPassword: '',
    latitude: '',
    longitude: '',
    locationAddress: '',
    locationRecordedAt: '',
    userRole: '', // Add userRole to preserve existing role when editing
    // created_by: null, // Add member's user_id if they create the user
  })
  useEffect(() => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    if (userInfo?.userRole === 'member') {
      const code =
        userInfo?.extraDetails?.aarogyadootIdNumber ||
        (userInfo?.extraDetails?.member_id != null
          ? `Member#${userInfo.extraDetails.member_id}`
          : '')
      setFormData((prev) => ({ ...prev, aarogyadootMemberId: code }))
    }
  }, [])

  useEffect(() => {
    if (Object.keys(initialDataUpdated).length > 0) {
      // merge initialDataUpdated into formData but keep paymentScreenshot as null (file)
setFormData((prev) => ({
  ...prev,
  ...initialDataUpdated,
  paymentScreenshot: prev.paymentScreenshot, // preserve file
}))    }
  }, [initialDataUpdated])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  useEffect(() => {
    if (isMember) {
      setMemberLookupValid(true)
      setMemberLookupName('')
      setMemberLookupDesignation('')
      setMemberLookupLoading(false)
      return
    }

    const enteredId = String(formData.aarogyadootMemberId || '').trim()
    if (!enteredId) {
      setMemberLookupValid(null)
      setMemberLookupName('')
      setMemberLookupDesignation('')
      setMemberLookupLoading(false)
      return
    }

    const timer = setTimeout(async () => {
      setMemberLookupLoading(true)
      try {
        const res = await axios.post(`${import.meta.env.VITE_API_URL}validate-aarogyadoot-id.php`, {
          aarogyadootIdNumber: enteredId,
        })

        if (res.data?.status === 'valid') {
          setMemberLookupValid(true)
          setMemberLookupName(res.data?.name || '')
          setMemberLookupDesignation(String(res.data?.designation || '').trim().toLowerCase())
        } else {
          setMemberLookupValid(false)
          setMemberLookupName('')
          setMemberLookupDesignation('')
        }
      } catch (error) {
        setMemberLookupValid(false)
        setMemberLookupName('')
        setMemberLookupDesignation('')
      } finally {
        setMemberLookupLoading(false)
      }
    }, 350)

    return () => clearTimeout(timer)
  }, [formData.aarogyadootMemberId, isMember])

  const memberLookupLabel =
    memberLookupDesignation === 'tc'
      ? 'TC'
      : memberLookupDesignation === 'aarogyadoot'
        ? 'Aarogyadoot'
        : 'Member'

  const loadAddressFromPin = () => {
    if (!formData.pinCode) return
    setLoadingAddress(true)
    axios
      .get(`https://api.postalpincode.in/pincode/${formData.pinCode}`)
      .then((response) => {
        const postOffices = response.data[0].PostOffice
        if (postOffices && postOffices.length > 0) {
          const addressDetails = postOffices[0]
          setFormData((prev) => ({
            ...prev,
            taluka: addressDetails.Block || prev.taluka,
            district: addressDetails.District || prev.district,
            state: addressDetails.State || prev.state,
          }))
        }
      })
      .catch((err) => console.error('Pincode lookup failed', err))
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
      'district', // now required district instead of city
      'state',
    ]
    if (Object.keys(initialDataUpdated).length === 0) required.push('password')

    required.forEach((f) => {
      if (!formData[f]) formErrors[f] = 'This field is required'
    })

    if (formData.password !== formData.confirmPassword)
      formErrors.confirmPassword = 'Passwords do not match'

    setErrors(formErrors)
    return Object.keys(formErrors).length === 0
  }

  const handleFileChange = (e, field) => {
    const file = e.target.files && e.target.files[0]
    if (!file) return
    if (field === 'paymentScreenshot') {
      setPaymentScreenshotFile(file)
    }
    setFormData((p) => ({
      ...p,
      [field]: file,
      // If user picks screenshot, force paid so backend receives consistent state
      ...(field === 'paymentScreenshot' && !p.paymentStatus ? { paymentStatus: 'paid' } : {}),
    }))
  }

  const removeUploadedFile = (field) => {
    setFormData((p) => ({ ...p, [field]: null }))
    if (field === 'paymentScreenshot') {
      setPaymentScreenshotFile(null)
    }
    if (fileInputRefs.current[field]) fileInputRefs.current[field].value = ''
    // also remove existing URL preview if any
    if (field === 'paymentScreenshot' && initialDataUpdated.paymentScreenshot) {
      setInitialDataUpdated((prev) => {
        const copy = { ...prev }
        delete copy.paymentScreenshot
        return copy
      })
    }
  }

  const buildPaidRegistrationFormData = (payment) => {
    const fd = new FormData()
    const fieldsToSend = [
      'firstName',
      'lastName',
      'mobileNumber',
      'email',
      'aarogyadootCardNumber',
      'aarogyadootMemberId',
      'addressLine1',
      'taluka',
      'district',
      'state',
      'pinCode',
      'password',
      'confirmPassword',
      'userRole',
    ]

    fieldsToSend.forEach((key) => {
      const value = formData[key]
      if (value !== null && value !== undefined && value !== '') {
        fd.append(key, value)
      }
    })

    if (userInfo?.userRole === 'member') {
      fd.set('aarogyadootMemberId', loggedInMemberCode)
    } else if (formData.aarogyadootMemberId && formData.aarogyadootMemberId.trim()) {
      fd.set('aarogyadootMemberId', formData.aarogyadootMemberId.trim())
    } else {
      fd.set('aarogyadootMemberId', 'NO')
    }

    if (formData.district) {
      fd.append('city', formData.district)
    }

    fd.set('paymentStatus', 'Paid')
    fd.set('razorpay_order_id', payment.orderId || '')
    fd.set('razorpay_payment_id', payment.paymentId || '')
    fd.set('razorpay_signature', payment.signature || '')
    fd.set('razorpay_amount', payment.amount || '')
    const localPaymentDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 19)
      .replace('T', ' ')
    fd.set('razorpay_payment_date', payment.paymentDate || localPaymentDate)

    return fd
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setIsSubmit(true)
    setErrorMessage('')

    if (!validate()) {
      setIsSubmit(false)
      return
    }

    if (Object.keys(initialDataUpdated).length === 0) {
      setErrorMessage('Please complete Razorpay payment to create your account.')
      setIsSubmit(false)
      return
    }

    const url =
      Object.keys(initialDataUpdated).length > 0
        ? `${import.meta.env.VITE_API_URL}edit-user.php`
        : `${import.meta.env.VITE_API_URL}register-user.php`
    const fd = new FormData()
    // send user id when editing
    if (initialDataUpdated.user_id) {
      fd.append('user_id', initialDataUpdated.user_id)
    }
    // Only send the fields that are actually on the form and needed by backend
    const fieldsToSend = [
      'firstName',
      'lastName',
      'mobileNumber',
      'email',
      'aarogyadootCardNumber',
      'aarogyadootMemberId',
      'addressLine1',
      'taluka',
      'district',
      'state',
      'pinCode',
      'password',
      'confirmPassword',
      'userRole', // Include userRole to preserve user's role when editing
      'paymentStatus',
    ]

    fieldsToSend.forEach((k) => {
      const v = formData[k]
      if (v !== null && v !== undefined && v !== '') {
        fd.append(k, v)
      }
    })

    if (userInfo?.userRole === 'member') {
      fd.set('aarogyadootMemberId', loggedInMemberCode)
    } else if (formData.aarogyadootMemberId && formData.aarogyadootMemberId.trim()) {
      fd.set('aarogyadootMemberId', formData.aarogyadootMemberId.trim())
    } else {
      fd.set('aarogyadootMemberId', 'NO')
    }

    // Use district as city (same as members do)
    if (formData.district) {
      fd.append('city', formData.district)
    }

    // New Razorpay registrations are created as pending, then marked Paid after verification.
    if (Object.keys(initialDataUpdated).length === 0) {
      fd.set('paymentStatus', 'pending')
    } else if (!fd.get('paymentStatus')) {
      fd.set('paymentStatus', 'pending')
    }

    if (Object.keys(initialDataUpdated).length > 0) {
      const file =
        paymentScreenshotFile ||
        fileInputRefs.current['paymentScreenshot']?.files?.[0] ||
        formData.paymentScreenshot
      if (file) {
        fd.set('paymentStatus', 'paid')
        fd.append('paymentScreenshot', file)
      }
    }

    // // First, log to echo API to debug what's being sent
    // axios
    //   .post(`${import.meta.env.VITE_API_URL}echo-request.php`, fd)
    //   .then((echoRes) => {
    //     console.log('📋 Echo API Response:', echoRes.data)
    //   })
    //   .catch((echoErr) => {
    //     console.log('⚠️ Echo API failed:', echoErr.message)
    //   })

    axios
      // Let axios/browser set multipart boundary automatically for file uploads
      .post(url, fd)
      .then((res) => {
        if (res.data.status === 'success') {
          if (Object.keys(initialDataUpdated).length === 0) {
            const createdUserId =
              res.data.user_id ||
              res.data.user?.user_id ||
              res.data.extraDetails?.user_id ||
              res.data.extraDetails?.id
            const createdLoginId =
              res.data.login_id ||
              res.data.user?.login_id ||
              res.data.extraDetails?.login_id

            if (!createdUserId && !createdLoginId) {
              setErrorMessage('Account was created, but payment could not start because user ID/login ID was missing.')
              return
            }

            setPendingPaymentUser({
              user_id: createdUserId,
              login_id: createdLoginId,
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              mobileNumber: formData.mobileNumber,
              userRole: 'user',
              response: res.data,
            })
          } else if (onSave) {
            onSave(res.data.extraDetails || res.data.user || res.data)
          } else {
            setErrorMessage('')
          }
        } else {
          const errorMsg = res.data.message || 'Registration failed. Please check your details.'
          setErrorMessage(errorMsg)
          console.error('API Error:', errorMsg, res.data)
        }
      })
      .catch((err) => {
        console.error('❌ Request failed:', err)
        const errorMsg =
          err.response?.data?.message ||
          err.message ||
          'Failed to save user. Please check your internet connection.'
        setErrorMessage(errorMsg)
        console.error('Save failed:', err.response?.data || err.message)
      })
      .finally(() => setIsSubmit(false))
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
      .post(`${import.meta.env.VITE_API_URL}register-user.php`, buildPaidRegistrationFormData(payment))
      .then((res) => {
        if (res.data.status !== 'success') {
          throw new Error(res.data.message || 'Payment succeeded, but registration failed.')
        }

        setPendingPaymentUser({ response: res.data })
        setPaymentCompleted(true)
        setFormData((prev) => ({ ...prev, paymentStatus: 'Paid' }))

        // ✅ Update localStorage with the generated aarogyadootUserId
        const aarogyadootUserId = res.data.aarogyadootUserId || res.data.user?.aarogyadootUserId || null
        let userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
        if (!userInfo.extraDetails) {
          userInfo.extraDetails = {}
        }
        userInfo.extraDetails.aarogyadootUserId = aarogyadootUserId
        userInfo.extraDetails.user_id = res.data.user_id || res.data.user?.user_id
        localStorage.setItem('userInfo', JSON.stringify(userInfo))

        if (onSave) {
          onSave({
            ...res.data,
            payment,
            paymentStatus: 'Paid',
            aarogyadootUserId,
          })
        }
      })
      .catch((err) => {
        const errorMsg =
          err.response?.data?.message ||
          err.message ||
          'Payment succeeded, but account creation failed. Please contact support.'
        setErrorMessage(errorMsg)
      })
      .finally(() => setIsSubmit(false))
  }

  return (
    <CForm onSubmit={handleSubmit}>
      <div className="container-fluid p-0">
        {Object.keys(initialDataUpdated).length > 0 && <h5 className="mb-3">Basic Info</h5>}

        <div className="row g-3">
          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="firstName"
                id="firstName"
                placeholder="First Name"
                onChange={handleChange}
                value={formData.firstName || ''}
                invalid={!!errors.firstName}
              />
              <CFormLabel htmlFor="firstName">First Name</CFormLabel>
            </CFormFloating>
            {errors.firstName && (
              <small className="text-danger d-block mt-1">{errors.firstName}</small>
            )}
          </div>

          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="lastName"
                id="lastName"
                placeholder="Last Name"
                onChange={handleChange}
                value={formData.lastName || ''}
                invalid={!!errors.lastName}
              />
              <CFormLabel htmlFor="lastName">Last Name</CFormLabel>
            </CFormFloating>
            {errors.lastName && (
              <small className="text-danger d-block mt-1">{errors.lastName}</small>
            )}
          </div>
          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="mobileNumber"
                id="mobileNumber"
                placeholder="Mobile Number"
                maxLength={10}
                onChange={handleChange}
                value={formData.mobileNumber || ''}
                invalid={!!errors.mobileNumber}
              />
              <CFormLabel htmlFor="mobileNumber">Mobile Number</CFormLabel>
            </CFormFloating>
            {errors.mobileNumber && (
              <small className="text-danger d-block mt-1">{errors.mobileNumber}</small>
            )}
          </div>

          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                type="email"
                name="email"
                id="email"
                placeholder="Email"
                onChange={handleChange}
                value={formData.email || ''}
                invalid={!!errors.email}
              />
              <CFormLabel htmlFor="email">Email</CFormLabel>
            </CFormFloating>
            {errors.email && <small className="text-danger d-block mt-1">{errors.email}</small>}
          </div>

          {/* <div className="col-12">
            <CFormFloating>
              <CFormInput name="aarogyadootCardNumber" id="aarogyadootCardNumber" placeholder="Aarogyadoot Card Number" onChange={handleChange} value={formData.aarogyadootCardNumber || ''} />
              <CFormLabel htmlFor="aarogyadootCardNumber">Aarogyadoot Card Number</CFormLabel>
            </CFormFloating>
          </div> */}

          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="aarogyadootMemberId"
                id="aarogyadootMemberId"
                placeholder="Member ID No."
                value={isMember ? loggedInMemberCode || '' : formData.aarogyadootMemberId || ''}
                onChange={!isMember ? handleChange : undefined}
                readOnly={isMember}
                disabled={isMember}
                title={isMember ? 'Auto-filled from your login. Cannot be changed.' : ''}
              />
              <CFormLabel htmlFor="aarogyadootMemberId">
                Member ID No. {userInfo?.userRole === 'member' && '(auto-filled)'}
              </CFormLabel>
            </CFormFloating>
            {!isMember && memberLookupLoading && (
              <small className="text-muted d-block mt-1">Checking member ID...</small>
            )}
            {!isMember && !memberLookupLoading && memberLookupValid === true && memberLookupName && (
              <small className="text-info d-block mt-1">{memberLookupLabel}: {memberLookupName}</small>
            )}
            {!isMember && !memberLookupLoading && memberLookupValid === false && formData.aarogyadootMemberId && (
              <small className="text-danger d-block mt-1">Member ID not found</small>
            )}
          </div>

          {Object.keys(initialDataUpdated).length > 0 && (
            <>
          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormSelect
                name="paymentStatus"
                id="paymentStatus"
                value={formData.paymentStatus || ''}
                onChange={handleChange}
              >
                <option value="">Select Status</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
              </CFormSelect>
              <CFormLabel htmlFor="paymentStatus">Payment Status</CFormLabel>
            </CFormFloating>
          </div>
            </>
          )}

          <div className="col-12">
            <CInputGroup>
              <CFormFloating className="flex-grow-1">
                <CFormInput
                  name="pinCode"
                  id="pinCode"
                  placeholder="Pin Code"
                  onChange={handleChange}
                  value={formData.pinCode || ''}
                  invalid={!!errors.pinCode}
                />
                <CFormLabel htmlFor="pinCode">Pin Code</CFormLabel>
              </CFormFloating>
              <CInputGroupText style={{ cursor: 'pointer' }} onClick={loadAddressFromPin}>
                <CIcon icon={cilSearch} /> {loadingAddress ? 'Loading...' : 'Search'}
              </CInputGroupText>
            </CInputGroup>
            {errors.pinCode && <small className="text-danger d-block mt-1">{errors.pinCode}</small>}
          </div>

          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="addressLine1"
                id="addressLine1"
                placeholder="Address Line 1"
                onChange={handleChange}
                value={formData.addressLine1 || ''}
                invalid={!!errors.addressLine1}
              />
              <CFormLabel htmlFor="addressLine1">Address</CFormLabel>
            </CFormFloating>
            {errors.addressLine1 && (
              <small className="text-danger d-block mt-1">{errors.addressLine1}</small>
            )}
          </div>

          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="taluka"
                id="taluka"
                placeholder="Taluka"
                onChange={handleChange}
                value={formData.taluka || ''}
                invalid={!!errors.taluka}
              />
              <CFormLabel htmlFor="taluka">Taluka/District</CFormLabel>
            </CFormFloating>
            {errors.taluka && <small className="text-danger d-block mt-1">{errors.taluka}</small>}
          </div>

          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="district"
                id="district"
                placeholder="District"
                onChange={handleChange}
                value={formData.district || ''}
                invalid={!!errors.district}
              />
              <CFormLabel htmlFor="district">City</CFormLabel>
            </CFormFloating>
            {errors.district && (
              <small className="text-danger d-block mt-1">{errors.district}</small>
            )}
          </div>

          <div className="col-lg-6 col-md-6 col-12">
            <CFormFloating>
              <CFormInput
                name="state"
                id="state"
                placeholder="State"
                onChange={handleChange}
                value={formData.state || ''}
                invalid={!!errors.state}
              />
              <CFormLabel htmlFor="state">State</CFormLabel>
            </CFormFloating>
            {errors.state && <small className="text-danger d-block mt-1">{errors.state}</small>}
          </div>

          {Object.keys(initialDataUpdated).length === 0 && (
            <>
              <div className="col-lg-6 col-md-6 col-12">
                <CFormFloating>
                  <CFormInput
                    type="password"
                    name="password"
                    id="password"
                    placeholder="Password"
                    onChange={handleChange}
                    value={formData.password || ''}
                    invalid={!!errors.password}
                  />
                  <CFormLabel htmlFor="password">Password</CFormLabel>
                </CFormFloating>
                {errors.password && (
                  <small className="text-danger d-block mt-1">{errors.password}</small>
                )}
              </div>

              <div className="col-lg-6 col-md-6 col-12">
                <CFormFloating>
                  <CFormInput
                    type="password"
                    name="confirmPassword"
                    id="confirmPassword"
                    placeholder="Repeat Password"
                    onChange={handleChange}
                    value={formData.confirmPassword || ''}
                    invalid={!!errors.confirmPassword}
                  />
                  <CFormLabel htmlFor="confirmPassword">Repeat Password</CFormLabel>
                </CFormFloating>
                {errors.confirmPassword && (
                  <small className="text-danger d-block mt-1">{errors.confirmPassword}</small>
                )}
              </div>
            </>
          )}
        </div>

        {/* Buttons and messages */}
        <div className="mt-4">
          {errorMessage && <CAlert color="danger">{errorMessage}</CAlert>}
          
          {Object.keys(initialDataUpdated).length === 0 && !paymentCompleted && (
            <CAlert color="info" className="mb-3">
              Complete Razorpay payment to create this registration and download the PDF receipt.
            </CAlert>
          )}
          {paymentCompleted && (
            <CAlert color="success" className="mb-3">
              Payment verified successfully. The receipt PDF has been downloaded.
            </CAlert>
          )}
          <div className="d-grid">
            {Object.keys(initialDataUpdated).length === 0 ? (
              <RazorpayButton
                userRole="user"
                firstName={formData.firstName}
                lastName={formData.lastName}
                email={formData.email}
                mobileNumber={formData.mobileNumber}
                memberId={isMember ? loggedInMemberCode : formData.aarogyadootMemberId}
                memberName={isMember ? loggedInMemberName : memberLookupName}
                hasValidMember={isMember || memberLookupValid === true}
                onBeforePayment={handleBeforePayment}
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentError={setErrorMessage}
                disabled={isSubmit || paymentCompleted}
              />
            ) : (
              <CButton disabled={isSubmit} color="warning" type="submit">
                <CIcon icon={cilSave} /> Update Account {isSubmit && <CSpinner size="sm" />}
              </CButton>
            )}
          </div>
        </div>
      </div>
    </CForm>
  )
}

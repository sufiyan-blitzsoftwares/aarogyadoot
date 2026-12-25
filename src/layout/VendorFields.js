import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CIcon from '@coreui/icons-react';
import Cookies from 'js-cookie';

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
} from '@coreui/react';
import { cilSave, cilSearch, cilUserPlus } from '@coreui/icons';

export default function VendorFields({ initialData, onSave }) {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
    const isEditMode = Boolean(initialData && Object.keys(initialData).length > 0);
    const [formData, setFormData] = useState({
        vendorType: '',
        customVendorType: '',
        vendorName: '',
        vendorFirmName: '',
        mobileNumber: '',
        addressLine1: '',
        addressLine2: '',
        taluka: '',
        district: '',
        pinCode: '',
        city: '',
        state: '',
        discount: '',
        openingTime: '',
        closingTime: '',
        password: '',
        confirmPassword: '',
        profilePicture: '',
        termsAccepted: false,
    });

    const [errors, setErrors] = useState({});
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmit, setIsSubmit] = useState(false);

    // const handleChange = (e) => {
    //     setFormData({ ...formData, [e.target.name]: e.target.value });
    // };

    const handleChange = (e) => {
        const { name, value, files, type, checked } = e.target;
        if (name === "profilePicture") {
          setFormData({ ...formData, profilePicture: files[0] });
        } else if (type === 'checkbox') {
          setFormData({ ...formData, [name]: checked });
        } else {
          setFormData({ ...formData, [name]: value });
        }
      };

    const validate = () => {
        const formErrors = {};
        let requiredFields = [
            'vendorType',
            'vendorName',
            'vendorFirmName',
            'mobileNumber',
            'addressLine1',
            'taluka',
            'district',
            'pinCode',
            'state',
            'openingTime',
            'closingTime',
        ];

        if (!isEditMode) {
            requiredFields.push('password');
        }

        if (formData.vendorType === 'Other' && !formData.customVendorType) {
            formErrors.customVendorType = 'Please enter your vendor type';
        }

        requiredFields.forEach((field) => {
            if (!formData[field]) {
                formErrors[field] = 'This field is required';
            }
        });

        if (formData.password !== formData.confirmPassword) {
            formErrors.confirmPassword = 'Passwords do not match'
        }

        setErrors(formErrors);
        return Object.keys(formErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmit(true);

        if (validate()) {
            const url = isEditMode
                ? `${import.meta.env.VITE_API_URL}edit-vendor.php`
                : `${import.meta.env.VITE_API_URL}register-vendor.php`;

            // Create FormData to handle file uploads
            const fd = new FormData();
            Object.keys(formData).forEach((k) => {
                const v = formData[k];
                if (v instanceof File) {
                    fd.append(k, v);
                } else {
                    fd.append(k, v === null || typeof v === 'undefined' ? '' : v);
                }
            });
            if (!fd.get('city')) {
                fd.set('city', formData.district || '');
            }
            if (!isEditMode) {
                fd.set('paymentStatus', 'Free');
            }

            axios
                .post(url, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
                .then((response) => {
                    setErrorMessage('');
                    if (response.data.status === 'success') {
                        if (!isEditMode && onSave) {
                            onSave(response.data.vendor || response.data);
                        } else if (onSave) {
                            onSave(response.data.vendor);
                            let userInfo = JSON.parse(localStorage.getItem("userInfo") || '{}');
                            userInfo.extraDetails = response.data.extraDetails
                            localStorage.setItem("userInfo", JSON.stringify(userInfo));
                        } else {
                            alert('Vendor successfully added!')
                            window.location.href = '/'
                        }
                    } else {
                        const errorMsg = response.data.message || 'Vendor registration failed. Please check your details.'
                        setErrorMessage(errorMsg);
                        console.error('API Error:', errorMsg, response.data)
                    }
                    setIsSubmit(false);
                })
                .catch((err) => {
                    setIsSubmit(false);
                    const errorMsg = err.response?.data?.message || err.message || 'Failed to save vendor details'
                    setErrorMessage(errorMsg);
                    console.error('Save failed:', err.response?.data || err.message)
                });
        } else {
            setIsSubmit(false);
        }
    };

    const [loadingAddress, setLoadingAddress] = useState(false);
    const loadAddressFromPin = () => {
        if (formData.pinCode) {
            setLoadingAddress(true);
            axios
                .get(`https://api.postalpincode.in/pincode/${formData.pinCode}`)
                .then((response) => {
                    const postOffices = response.data[0].PostOffice;
                    if (postOffices.length > 0) {
                        const addressDetails = postOffices[0];

                        setFormData({
                            ...formData,
                            addressLine2: addressDetails.Name,
                            taluka: addressDetails.Block,
                            district: addressDetails.District,
                            city: addressDetails.Region,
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

    useEffect(() => {
        if (isEditMode) {
            setFormData({
                ...initialData,
                confirmPassword: initialData.password,
            })
        }
    }, [initialData, isEditMode])

    return (
        <CForm onSubmit={handleSubmit}>
            <CFormFloating className="mb-3">
                <CFormSelect
                    disabled={isEditMode}
                    name="vendorType"
                    id="vendorType"
                    onChange={handleChange}
                    value={formData.vendorType || ''}
                    invalid={!!errors.vendorType}
                >
                    <option value="">Select Vendor Type</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Children OPD">Children OPD</option>
                    <option value="Eyes Hospital">Eyes Hospital</option>
                    <option value="ENT Hospital">ENT Hospital</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Ayurvedic Clinic">Ayurvedic Clinic</option>
                    <option value="Pathology">Pathology</option>
                    <option value="Sonography / X-Ray / CT Scan">Sonography / X-Ray / CT Scan</option>
                    <option value="Medical Generic">Medical / Generic</option>
                    <option value="Govt Yojna">Govt Yojna</option>
                    <option value="Ambulance">Ambulance</option>
                    <option value="Blood Bank">Blood Bank</option>
                    <option value="Speciality Hospital">Speciality Hospital</option>
                    <option value="Multi-Speciality Hospital">
                        Multi-Speciality Hospital
                    </option>
                    <option value="Multi-Speciality with Yojna">
                        Multi-Speciality with Yojna
                    </option>
                    <option value="Other">Other</option>
                </CFormSelect>
                <CFormLabel htmlFor="vendorType">Vendor Type</CFormLabel>
            </CFormFloating>

            {formData.vendorType === 'Other' && (
                <CFormFloating className="mb-3">
                    <CFormInput
                        name="customVendorType"
                        id="customVendorType"
                        placeholder="Enter your vendor type"
                        onChange={handleChange}
                        value={formData.customVendorType || ''}
                        invalid={!!errors.customVendorType}
                    />
                    <CFormLabel htmlFor="customVendorType">Custom Vendor Type</CFormLabel>
                    {errors.customVendorType && (
                        <div className="invalid-feedback d-block">{errors.customVendorType}</div>
                    )}
                </CFormFloating>
            )}

            <CFormFloating className="mb-3">
  <CFormInput
    type="file"
    name="profilePicture"
    id="profilePicture"
    accept="image/*"
    onChange={(e) => handleChange(e)} // optional tweak
    invalid={Boolean(errors.profilePicture)}
  />
  <CFormLabel htmlFor="profilePicture">Upload Profile Picture</CFormLabel>
  {isEditMode && initialData?.profilePicture && (
    <div className="mt-1 ms-2">
      <small className="text-success" style={{ fontWeight: '600' }}>
        ÃƒÂ¢Ã…â€œÃ¢â‚¬Â¦ Profile picture already uploaded. You can upload a new one to replace it.
      </small>
    </div>
  )}
  {errors.profilePicture && (
    <CAlert color="danger" className="mt-2">
      {errors.profilePicture}
    </CAlert>
  )}
</CFormFloating>




            <CFormFloating className="mb-3">
    <CFormSelect
        name="discount"
        id="discount"
        onChange={handleChange}
        value={formData.discount || ''}
        invalid={!!errors.discount}
    >
        <option value="" disabled hidden>
            Select Discount
        </option>
        {[5, 10, 15, 20].map((value) => (
            <option key={value} value={value}>
                {value}%
            </option>
        ))}
    </CFormSelect>
    <CFormLabel htmlFor="discount">Discount</CFormLabel>
</CFormFloating>

            


            <CFormFloating className="mb-3">
                <CFormInput
                    name="vendorName"
                    id="vendorName"
                    placeholder="Vendor Name"
                    onChange={handleChange}
                    value={formData.vendorName || ''}
                    invalid={!!errors.vendorName}
                />
                <CFormLabel htmlFor="vendorName">Vendor Name</CFormLabel>
            </CFormFloating>

            <CFormFloating className="mb-3">
                <CFormInput
                    name="vendorFirmName"
                    id="vendorFirmName"
                    placeholder="Vendor Firm Name"
                    onChange={handleChange}
                    value={formData.vendorFirmName || ''}
                    invalid={!!errors.vendorFirmName}
                />
                <CFormLabel htmlFor="vendorFirmName">Vendor Firm Name</CFormLabel>
            </CFormFloating>

            <CFormFloating className="mb-3">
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
                            name="addressLine1"
                            id="floatingAddressLine1"
                            placeholder="Address Line 1"
                            onChange={handleChange}
                            value={formData.addressLine1 || ''}
                            invalid={!!errors.addressLine1}
                        />
                        <CFormLabel htmlFor="floatingAddressLine1">Address Line </CFormLabel>
                    </CFormFloating>
                </div>
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="taluka"
                            id="floatingTaluka"
                            placeholder="Taluka"
                            onChange={handleChange}
                            value={formData.taluka || ''}
                            invalid={!!errors.taluka}
                        />
                        <CFormLabel htmlFor="floatingTaluka">Taluka</CFormLabel>
                    </CFormFloating>
                </div>
            </div>
            <div className="row">
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="district"
                            id="floatingDistrict"
                            placeholder="District"
                            onChange={handleChange}
                            value={formData.district || ''}
                            invalid={!!errors.district}
                        />
                        <CFormLabel htmlFor="floatingDistrict">District</CFormLabel>
                    </CFormFloating>
                </div>
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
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

            <div className="row">
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="openingTime"
                            id="openingTime"
                            placeholder="Opening Time"
                            onChange={handleChange}
                            value={formData.openingTime || ''}
                            invalid={!!errors.openingTime}
                        />
                        <CFormLabel htmlFor="openingTime">Opening Time</CFormLabel>
                    </CFormFloating>
                </div>
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="closingTime"
                            id="closingTime"
                            placeholder="Closing Time"
                            onChange={handleChange}
                            value={formData.closingTime || ''}
                            invalid={!!errors.closingTime}
                        />
                        <CFormLabel htmlFor="closingTime">Closing Time</CFormLabel>
                    </CFormFloating>
                </div>
            </div>

            {!isEditMode && (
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

            

            
<> 
    {/* Terms & Conditions */}
    <strong>Aarogyadoot Organization's Vendor Registration Communication:</strong>
    <ul style={{ paddingLeft: "20px", marginTop: "10px" }}>
        <li><strong>Free Registration:</strong> No hidden charges apply.</li>
        <li><strong>Zero Commission Policy:</strong> No commission on appointments/services.</li>
        <li><strong>Patient Benefits:</strong> Hospitals can offer discounts (5%, 10%, etc.).</li>
        <li><strong>Support for Needy Patients:</strong> Hospitals may provide concessional rates.</li>
        <li><strong>Strict Anti-Corruption Policy:</strong> Report commission demands to <strong>7030515891</strong>.</li>
        <li><strong>Health Camps:</strong> Hospitals can support free health camps.</li>
        <li><strong>Mission:</strong> Ensure affordable healthcare for all.</li>
    </ul>

    {/* Terms & Conditions in Marathi */}
    <strong>आरोग्यदूत ऑर्गनायझेशन मार्फत वेंडर रजिस्ट्रेशन:</strong>
    <ul style={{ paddingLeft: "20px", marginTop: "10px" }}>
        <li>आरोग्यदूत ऑर्गनायझेशन मार्फत वेंडर चे रजिस्ट्रेशन पूर्णपणे मोफत आहे.</li>
        <li>रजिस्ट्रेशनसाठी कुठलाही चार्ज लागू होत नाही.</li>
        <li>पेशंटला कुठल्याही अपॉइंटमेंट/सेवेसाठी कुठलेही कमिशन घेतले जात नाही.</li>
        <li>हॉस्पिटल त्यांच्याकडून पेशंटला डिस्काउंट देऊ शकतात (5%, 10%, इत्यादी).</li>
        <li>गरजू पेशंटसाठी हॉस्पिटल सवलतीच्या दरात सेवा देऊ शकतात.</li>
        <li>जर कोणी आरोग्यदूत नावाने कमिशन मागत असेल तर <strong>7030515891</strong> या नंबरवर संपर्क साधा.</li>
        <li>हॉस्पिटल मोफत आरोग्य कॅम्पसाठी सपोर्ट करू शकतात.</li>
        <li>सर्वांसाठी आरोग्य सेवा, हेच आमचे ध्येय.</li>
    </ul>

    {/* Checkbox */}
    <div className="form-check mt-3">
      <input
        type="checkbox"
        className="form-check-input"
        id="termsAccepted"
        name="termsAccepted"
        checked={formData.termsAccepted}
        onChange={handleChange}
        required
      />
      <label className="form-check-label" htmlFor="termsAccepted">
        I accept the terms and conditions.
      </label>
    </div>
</>


            

            {errorMessage && <CAlert color="danger">{errorMessage}</CAlert>}
            <div className="d-grid">
                {!isEditMode ? (
                    <CButton disabled={isSubmit} color="primary" type="submit">
                        <CIcon icon={cilSave} /> Create Vendor Account{' '}
                        {isSubmit && <CSpinner size="sm" color="default" variant="grow" />}
                    </CButton>
                ) : (
                    <CButton disabled={isSubmit ? true : false} color="warning" type="submit">
                        <CIcon icon={cilSave} /> Update Vendor{' '}
                        {isSubmit && <CSpinner size="sm" color="default" variant="grow" />}
                    </CButton>
                )}
            </div>
        </CForm>
    );
}

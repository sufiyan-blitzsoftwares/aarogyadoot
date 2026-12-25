import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import CIcon from '@coreui/icons-react';
import {
    CAlert,
    CButton,
    CForm,
    CFormFloating,
    CFormInput,
    CFormLabel,
    CFormSelect,
    CSpinner,
} from '@coreui/react';
import { cilSave } from '@coreui/icons';

export default function VendorServiceFields({ type, initialData, onSave }) {
    const [formData, setFormData] = useState({
        vendorType: '',
        vendorServiceName: '',
        vendor_id: '',
        mobileNumber: '',
        addressLine1: '',
        addressLine2: '',
        taluka: '',
        district: '',
        pinCode: '',
        city: '',
        state: '',
    });

    const [errors, setErrors] = useState({});
    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmit, setIsSubmit] = useState(false);
    const [vendorList, setVendorList] = useState([]);  // To store vendor list

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const validate = () => {
        const formErrors = {};
        const requiredFields = [
            'vendorServiceName',
            'vendor_id',
            'mobileNumber',
            'addressLine1',
            'taluka',
            'district',
            'pinCode',
            'city',
            'state',
        ];

        requiredFields.forEach((field) => {
            if (!formData[field]) {
                formErrors[field] = 'This field is required';
            }
        });

        formData.vendorType = type;

        setErrors(formErrors);
        return Object.keys(formErrors).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        setIsSubmit(true);
        if (validate()) {
            const url = initialData
                ? `${import.meta.env.VITE_API_URL}edit-vendor-service.php`
                : `${import.meta.env.VITE_API_URL}register-vendor-service.php`;

            axios
                .post(url, formData)
                .then((response) => {
                    setErrorMessage('');
                    if (response.data.status === 'success') {
                        onSave(response.data.vendorService);
                    } else {
                        setErrorMessage(response.data.message);
                    }
                    setIsSubmit(false);
                })
                .catch(() => {
                    setIsSubmit(false);
                    setErrorMessage('Failed to save vendor service details');
                });
        } else {
            setIsSubmit(false);
        }
    };

    useEffect(() => {
        if (initialData) {
            setFormData({
                ...initialData,
                confirmPassword: initialData.password,
            })
        }
    }, [initialData])

    useEffect(() => {
        fetchVendors(type);
    }, [type]);

    const fetchVendors = (vendorType) => {
        axios
            .post(`${import.meta.env.VITE_API_URL}get-vendors-by-service-type.php`, {
                vendorType,
            })
            .then((response) => {
                if (response.data.status === 'success') {
                    setVendorList(response.data.vendors);
                } else {
                    setErrorMessage(response.data.message);
                }
            })
            .catch(() => {
                setErrorMessage('Failed to fetch vendors');
            });
    };

    return (
        <CForm onSubmit={handleSubmit}>

            <CFormFloating className="mb-3">
                <CFormSelect
                    name="vendor_id"
                    id="vendor_id"
                    onChange={handleChange}
                    value={formData.vendor_id || ''}
                    invalid={!!errors.vendor_id}
                >
                    <option value="">Select Vendor</option>
                    {vendorList && vendorList.map((vendor, index) => (
                        <option key={index} value={vendor.vendor_id}>
                            {vendor.vendorName}
                        </option>
                    ))}
                </CFormSelect>
                <CFormLabel htmlFor="vendor_id">Select Vendor</CFormLabel>
            </CFormFloating>

            <CFormFloating className="mb-3">
                <CFormInput
                    name="vendorServiceName"
                    id="vendorServiceName"
                    placeholder={`${type} Name`}
                    onChange={handleChange}
                    value={formData.vendorServiceName || ''}
                    invalid={!!errors.vendorServiceName}
                />
                <CFormLabel htmlFor="vendorServiceName">{type} Name</CFormLabel>
            </CFormFloating>

            <CFormFloating className="mb-3">
                <CFormInput
                    name="mobileNumber"
                    id="mobileNumber"
                    placeholder="Mobile Number"
                    onChange={handleChange}
                    value={formData.mobileNumber || ''}
                    invalid={!!errors.mobileNumber}
                />
                <CFormLabel htmlFor="mobileNumber">Mobile Number</CFormLabel>
            </CFormFloating>

            <CFormFloating className="mb-3">
                <CFormInput
                    name="addressLine1"
                    id="addressLine1"
                    placeholder="Address Line 1"
                    onChange={handleChange}
                    value={formData.addressLine1 || ''}
                    invalid={!!errors.addressLine1}
                />
                <CFormLabel htmlFor="addressLine1">Address Line 1</CFormLabel>
            </CFormFloating>

            <CFormFloating className="mb-3">
                <CFormInput
                    name="addressLine2"
                    id="addressLine2"
                    placeholder="Address Line 2"
                    onChange={handleChange}
                    value={formData.addressLine2 || ''}
                />
                <CFormLabel htmlFor="addressLine2">Address Line 2</CFormLabel>
            </CFormFloating>

            {/* Taluka, District, PinCode */}
            <div className="row">
                <div className="col-lg-4 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="taluka"
                            id="taluka"
                            placeholder="Taluka"
                            onChange={handleChange}
                            value={formData.taluka || ''}
                            invalid={!!errors.taluka}
                        />
                        <CFormLabel htmlFor="taluka">Taluka</CFormLabel>
                    </CFormFloating>
                </div>
                <div className="col-lg-4 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="district"
                            id="district"
                            placeholder="District"
                            onChange={handleChange}
                            value={formData.district || ''}
                            invalid={!!errors.district}
                        />
                        <CFormLabel htmlFor="district">District</CFormLabel>
                    </CFormFloating>
                </div>
                <div className="col-lg-4 col-12 mb-3">
                    <CFormFloating>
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
                </div>
            </div>

            {/* City and State */}
            <div className="row">
                <div className="col-lg-6 col-12 mb-3">
                    <CFormFloating>
                        <CFormInput
                            name="city"
                            id="city"
                            placeholder="City"
                            onChange={handleChange}
                            value={formData.city || ''}
                            invalid={!!errors.city}
                        />
                        <CFormLabel htmlFor="city">City</CFormLabel>
                    </CFormFloating>
                </div>
                <div className="col-lg-6 col-12 mb-3">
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
                </div>
            </div>

            {errorMessage && <CAlert color="danger">{errorMessage}</CAlert>}

            <div className="d-grid">
                {!initialData ? (
                    <CButton disabled={isSubmit ? true : false} color="primary" type="submit">
                        <CIcon icon={cilSave} /> Create {type}{' '}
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

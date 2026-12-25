const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (['localhost', '127.0.0.1'].includes(window.location.hostname)
    ? 'http://localhost/aarogyadoot2_new1/API/'
    : `${window.location.origin}/API/`)
).replace(/\/?$/, '/')

// src/views/RoleUser/UserDashboard.jsx
import React, { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import { useLocation, useNavigate } from 'react-router-dom'
import { AppFooter, AppHeader, AppSidebar } from '../../components'
import navigation from '../../_nav'
import UserCard from './UserCard'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import aarogyadootLogo from '../../assets/images/logo.png'
import { downloadPDF, generateInvoicePDF } from '../../utils/generateInvoicePDF'

const UserDashboard = () => {
  const navigate = useNavigate()
  const routerLocation = useLocation()
  const storedUserInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
  const [userDetails, setUserDetails] = useState(storedUserInfo.extraDetails || {})
  const [editableFields, setEditableFields] = useState({})
  const [isEditing, setIsEditing] = useState(false)
  const [vendors, setVendors] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('details')
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [selectedVendor, setSelectedVendor] = useState(null)
  const [bookingData, setBookingData] = useState({
    patientName: '',
    relation: 'Self',
    appointmentDate: '',
    appointmentTime: '',
    symptoms: '',
    notes: '',
  })
  const [bookingError, setBookingError] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState('')
  const [isBooking, setIsBooking] = useState(false)
  const [acceptedAppointments, setAcceptedAppointments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(false)
  const hasLoadedUserDetailsRef = useRef(false)

  const handleTabChange = (tab) => {
    const rawId = String(userDetails?.aarogyadootUserId || '').trim().toLowerCase()
    const hasValidId = rawId !== '' && rawId !== 'n/a' && rawId !== 'not available'

    setActiveTab(tab)

    if (tab === 'vendors') {
      if (!hasValidId) {
        alert('User ID not available. Vendors tab is disabled until User ID is assigned.')
        setActiveTab('details')
        navigate('/user/dashboard')
        return
      }
      navigate('/vendors')
      return
    }

    if (tab === 'facilities') {
      if (!hasValidId) {
        alert('Patient Facilities are available only after admin approval and User ID assignment.')
        setActiveTab('details')
        return
      }
    }

    if (tab === 'details') {
      navigate('/user/dashboard')
    }
  }

  useEffect(() => {
    if (routerLocation.pathname === '/vendors') {
      const rawId = String(userDetails?.aarogyadootUserId || '').trim().toLowerCase()
      const hasValidId = rawId !== '' && rawId !== 'n/a' && rawId !== 'not available'

      if (!hasValidId) {
        if (isLoading) {
          return
        }

        navigate('/user/dashboard', { replace: true })
        setActiveTab('details')
        return
      }

      setActiveTab('vendors')
      return
    }

    if (routerLocation.pathname === '/user/dashboard' || routerLocation.pathname === '/') {
      setActiveTab('details')
    }
  }, [routerLocation.pathname, userDetails, isLoading, navigate])

  useEffect(() => {
    console.log('✅ UserDashboard Component Mounted')

    try {
      // Get user data directly from localStorage (same approach as UserEditProfile)
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
      const details = userInfo.extraDetails || {}

      console.log('📋 User Info:', userInfo)
      console.log('📋 User Details from localStorage:', details)
      console.log('📋 Details keys:', Object.keys(details))

      // Just set the details, even if empty - let the component handle it
      setIsLoading(false)
    } catch (error) {
      console.error('❌ Error loading user data:', error)
      setIsLoading(false)
    }

    // Fetch real vendor services from API
    fetchVendorServices()
  }, [navigate])

  const [familyMembers, setFamilyMembers] = useState([])
  const [newMember, setNewMember] = useState({
    name: '',
    relation: '',
    age: '',
    profilePic: '',
  })
  const [medicalDocuments, setMedicalDocuments] = useState([])
  const [newDocument, setNewDocument] = useState({
    patientName: '',
    relationship: '',
    diseaseName: '',
    hospitalName: '',
    medicalReport: null,
    hospitalBill: null,
  })
  const [patientFacilities, setPatientFacilities] = useState({
    patientName: '',
    billAmount: '',
    relation: 'Self',
    patientImage: null,
    hospitalName: '',
    hospitalPhone: '',
    hospitalBillPhoto: null,
    upiScannerPhoto: null,
  })
  const [patientFacilitiesRecords, setPatientFacilitiesRecords] = useState([])
  const [isLoadingFacilities, setIsLoadingFacilities] = useState(false)
  const [editingFacilitiesUserId, setEditingFacilitiesUserId] = useState(null)
  const [patientFacilitiesFormKey, setPatientFacilitiesFormKey] = useState(0)
  const [isSavingFacilities, setIsSavingFacilities] = useState(false)
  const [vendorSearchString, setVendorSearchString] = useState('')
  const [vendorTypeFilter, setVendorTypeFilter] = useState('All')
  const familyCardRefs = useRef({})
  const [downloadingIndex, setDownloadingIndex] = useState(null)
  const normalizeUploadedFileUrl = (filePath) => {
    const cleanPath = String(filePath || '').trim()
    if (!cleanPath) return ''
    const apiBaseUrl = API_BASE.replace(/\/?$/, '/')
    const uploadProxyBase = `${apiBaseUrl}serve-upload.php?path=`
    if (/uploads\//i.test(cleanPath)) {
      return `${uploadProxyBase}${encodeURIComponent(cleanPath)}`
    }
    if (/^https?:\/\//i.test(cleanPath)) return cleanPath
    if (cleanPath.startsWith('/')) return `${window.location.origin}${cleanPath}`
    return `${apiBaseUrl}${cleanPath.replace(/^\/+/, '')}`
  }
  const openUploadedFile = (filePath) => {
    const fileUrl = normalizeUploadedFileUrl(filePath)
    if (!fileUrl) return
    const isImageFile = /\.(png|jpe?g|gif|webp|bmp|svg)(\?.*)?$/i.test(fileUrl)

    if (!isImageFile) {
      window.open(fileUrl, '_blank', 'noopener,noreferrer')
      return
    }

    const probeImage = new Image()
    probeImage.onload = () => {
      window.open(fileUrl, '_blank', 'noopener,noreferrer')
    }
    probeImage.onerror = () => {
      alert('This file is missing or invalid on the server. Please re-upload it.')
    }
    probeImage.src = fileUrl
  }
  const getFamilyProfilePicSrc = (profilePic) => {
    if (!profilePic) return 'https://via.placeholder.com/60'
    if (profilePic instanceof File) return URL.createObjectURL(profilePic)
    if (/^data:image\//i.test(profilePic)) return profilePic
    if (/uploads\//i.test(profilePic)) return normalizeUploadedFileUrl(profilePic)
    if (/^https?:\/\//i.test(profilePic)) return profilePic
    return profilePic
  }
  const familyRelationOptions = [
    'Father',
    'Mother',
    'Wife',
    'Spouse',
    'Son',
    'Daughter',
    'Brother',
    'Sister',
    'Grandfather',
    'Grandmother',
  ]
  const relationOptions = [
    { value: 'Self', label: 'Self' },
    ...(userDetails.fatherName ? [{ value: 'Father', label: 'Father' }] : []),
    ...(userDetails.motherName ? [{ value: 'Mother', label: 'Mother' }] : []),
    ...(userDetails.wifeName || userDetails.spouseName ? [{ value: 'Spouse', label: 'Spouse' }] : []),
    ...(userDetails.sonName || userDetails.childDetails?.toLowerCase().includes('son') ? [{ value: 'Son', label: 'Son' }] : []),
    ...(userDetails.daughterName || userDetails.childDetails?.toLowerCase().includes('daughter') ? [{ value: 'Daughter', label: 'Daughter' }] : []),
    ...(userDetails.brotherName || userDetails.brotherDetails ? [{ value: 'Brother', label: 'Brother' }] : []),
    ...(userDetails.sisterName || userDetails.sisterDetails ? [{ value: 'Sister', label: 'Sister' }] : []),
    ...(userDetails.grandFatherName ? [{ value: 'Grandfather', label: 'Grandfather' }] : []),
    ...(userDetails.grandMotherName ? [{ value: 'Grandmother', label: 'Grandmother' }] : []),
    ...(familyMembers.length > 0
      ? familyMembers.map((member) => ({
          value: member.relation,
          label: member.relation,
        }))
      : []),
  ].filter((opt, index, self) => index === self.findIndex((t) => t.value === opt.value))

  const getFamilyMemberName = (relation) => {
    if (relation === 'Self') return fullName
    if (relation === 'Father' && userDetails.fatherName) return userDetails.fatherName
    if (relation === 'Mother' && userDetails.motherName) return userDetails.motherName
    if ((relation === 'Spouse' || relation === 'Wife') && (userDetails.wifeName || userDetails.spouseName))
      return userDetails.wifeName || userDetails.spouseName
    if (relation === 'Son' && (userDetails.sonName || (userDetails.childDetails?.toLowerCase().includes('son') ? userDetails.childDetails : '')))
      return userDetails.sonName || (userDetails.childDetails?.toLowerCase().includes('son') ? userDetails.childDetails : '')
    if (relation === 'Daughter' && (userDetails.daughterName || (userDetails.childDetails?.toLowerCase().includes('daughter') ? userDetails.childDetails : '')))
      return userDetails.daughterName || (userDetails.childDetails?.toLowerCase().includes('daughter') ? userDetails.childDetails : '')
    if (relation === 'Brother' && (userDetails.brotherName || userDetails.brotherDetails))
      return userDetails.brotherName || userDetails.brotherDetails
    if (relation === 'Sister' && (userDetails.sisterName || userDetails.sisterDetails))
      return userDetails.sisterName || userDetails.sisterDetails
    if (relation === 'Grandfather' && userDetails.grandFatherName) return userDetails.grandFatherName
    if (relation === 'Grandmother' && userDetails.grandMotherName) return userDetails.grandMotherName

    const member = familyMembers.find((m) => m.relation === relation)
    return member ? member.name : ''
  }
  const addFamilyMember = async () => {
    if (!userId) {
      alert('Cannot add family member: User ID is not available. Please log in again.');
      return;
    }

    if (!newMember.name || !newMember.relation || !newMember.age) {
      alert('Please fill all fields');
      return;
    }

    if (familyMembers.length >= 5) {
      alert('You can add maximum 5 family members');
      return;
    }

    try {
      const formData = new FormData()
      formData.append('user_id', userId)
      formData.append('name', newMember.name)
      formData.append('relation', newMember.relation)
      formData.append('age', newMember.age)
      if (newMember.profilePic instanceof File) {
        formData.append('profilePic', newMember.profilePic)
      }

      const response = await axios.post(`${API_BASE}save-user-family-member.php`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.status === 'success') {
        const savedMember = {
          ...newMember,
          profilePic: response.data.profile_pic || '',
          profile_pic: response.data.profile_pic || '',
          family_member_id: response.data.family_member_id || Date.now(),
        }

        setFamilyMembers((prev) => [savedMember, ...prev])
        setUserDetails((prev) => {
          const next = { ...prev }
          const relationKey = String(newMember.relation || '').trim().toLowerCase()

          if (relationKey === 'father') next.fatherName = newMember.name
          else if (relationKey === 'mother') next.motherName = newMember.name
          else if (relationKey === 'wife') next.wifeName = newMember.name
          else if (relationKey === 'spouse') {
            next.spouseName = newMember.name
            if (!next.wifeName) next.wifeName = newMember.name
          } else if (relationKey === 'son') {
            next.sonName = newMember.name
            if (!next.childDetails) next.childDetails = newMember.name
          } else if (relationKey === 'daughter') {
            next.daughterName = newMember.name
            if (!next.childDetails) next.childDetails = newMember.name
          } else if (relationKey === 'brother') {
            next.brotherName = newMember.name
            if (!next.brotherDetails) next.brotherDetails = newMember.name
          } else if (relationKey === 'sister') {
            next.sisterName = newMember.name
            if (!next.sisterDetails) next.sisterDetails = newMember.name
          } else if (relationKey === 'grandfather') next.grandFatherName = newMember.name
          else if (relationKey === 'grandmother') next.grandMotherName = newMember.name

          try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
            userInfo.extraDetails = next
            localStorage.setItem('userInfo', JSON.stringify(userInfo))
          } catch (error) {
            console.error('Failed to sync family member to localStorage:', error)
          }

          return next
        })
        setNewMember({ name: '', relation: '', age: '', profilePic: '' });
        alert('Family member added successfully!');
      } else {
        console.error('Failed to add family member, server response:', response.data);
        alert(`Error: ${response.data.message || 'An unknown error occurred.'}`);
      }
    } catch (error) {
      console.error('Error adding family member:', error.response || error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'An error occurred while adding the family member.'
      alert(errorMessage)
    }
  };

  const removeFamilyMember = (index) => {
    setFamilyMembers(familyMembers.filter((_, i) => i !== index))
  }

  const getRelationLabel = (relation) => {
    const relationMap = {
      Father: 'Father / पिता',
      Mother: 'Mother / माँ',
      Spouse: 'Spouse / पति-पत्नी',
      Son: 'Son / बेटा',
      Daughter: 'Daughter / बेटी',
      Brother: 'Brother / भाई',
      Sister: 'Sister / बहन',
    }
    return relationMap[relation] || relation
  }

  const downloadFamilyCardAsImage = async (index, member) => {
    const cardRef = familyCardRefs.current[`card-${index}`]
    if (!cardRef) {
      alert('Card not ready. Please try again.')
      return
    }

    try {
      setDownloadingIndex(index)
      const canvas = await html2canvas(cardRef, {
        scale: 3,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
      })

      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = `${member.name}-FamilyCard.png`
      link.click()
      setDownloadingIndex(null)
    } catch (error) {
      console.error('Error downloading image:', error)
      alert('Error downloading card image. Please try again.')
      setDownloadingIndex(null)
    }
  }

  const downloadFamilyCardAsPDF = async (index, member) => {
    const cardRef = familyCardRefs.current[`card-${index}`]
    if (!cardRef) {
      alert('Card not ready. Please try again.')
      return
    }

    try {
      setDownloadingIndex(index)
      const canvas = await html2canvas(cardRef, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [90, 50],
      })

      const imgWidth = 90
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight)
      pdf.save(`${member.name}-AarogyadootFamilyCard.pdf`)
      setDownloadingIndex(null)
    } catch (error) {
      console.error('Error downloading PDF:', error)
      alert('Error downloading PDF. Please try again.')
      setDownloadingIndex(null)
    }
  }

  const addMedicalDocument = () => {
    if (
      !newDocument.patientName ||
      !newDocument.relationship ||
      !newDocument.diseaseName ||
      !newDocument.hospitalName
    ) {
      alert(
        'Please fill all required fields (Patient Name, Relationship, Disease Name, Hospital Name)',
      )
      return
    }

    if (!newDocument.medicalReport && !newDocument.hospitalBill) {
      alert('Please upload at least one document (Medical Report or Hospital Bill)')
      return
    }

    if (medicalDocuments.length >= 10) {
      alert('You can add maximum 10 medical documents')
      return
    }

    const uploadDate = new Date().toLocaleDateString('en-IN')
    const doc = {
      id: Date.now(),
      patientName: newDocument.patientName,
      relationship: newDocument.relationship,
      diseaseName: newDocument.diseaseName,
      hospitalName: newDocument.hospitalName,
      uploadDate: uploadDate,
      files: {},
    }

    let filesLoaded = 0
    const totalFiles = (newDocument.medicalReport ? 1 : 0) + (newDocument.hospitalBill ? 1 : 0)

    const handleFileLoad = () => {
      filesLoaded++
      if (filesLoaded === totalFiles) {
        setMedicalDocuments([...medicalDocuments, doc])
        setNewDocument({
          patientName: '',
          relationship: '',
          diseaseName: '',
          hospitalName: '',
          medicalReport: null,
          hospitalBill: null,
        })
      }
    }

    if (newDocument.medicalReport) {
      const reader = new FileReader()
      reader.onload = (e) => {
        doc.files.medicalReport = {
          fileName: newDocument.medicalReport.name,
          fileData: e.target.result,
        }
        handleFileLoad()
      }
      reader.readAsDataURL(newDocument.medicalReport)
    }

    if (newDocument.hospitalBill) {
      const reader = new FileReader()
      reader.onload = (e) => {
        doc.files.hospitalBill = {
          fileName: newDocument.hospitalBill.name,
          fileData: e.target.result,
        }
        handleFileLoad()
      }
      reader.readAsDataURL(newDocument.hospitalBill)
    }
  }

  const removeMedicalDocument = (id) => {
    setMedicalDocuments(medicalDocuments.filter((doc) => doc.id !== id))
  }

  // ...existing code...
  const userId = userDetails.user_id
  const rawAarogyadootUserId = String(userDetails?.aarogyadootUserId || '').trim().toLowerCase()
  const hasValidAarogyadootUserId =
    rawAarogyadootUserId !== '' &&
    rawAarogyadootUserId !== 'n/a' &&
    rawAarogyadootUserId !== 'not available'

  useEffect(() => {
    if (!userId) return

    let active = true

    const refreshAcceptedAppointments = async () => {
      if (!active) return
      await fetchAcceptedAppointments()
    }

    refreshAcceptedAppointments()

    const handleFocus = () => {
      refreshAcceptedAppointments()
    }

    window.addEventListener('focus', handleFocus)
    const intervalId = window.setInterval(refreshAcceptedAppointments, 30000)

    return () => {
      active = false
      window.removeEventListener('focus', handleFocus)
      window.clearInterval(intervalId)
    }
  }, [userId])

  // ------------------------
  // NEW: poll server for updated user details (so admin approvals reflect on dashboard)
  // ------------------------
  useEffect(() => {
    if (!userId || hasLoadedUserDetailsRef.current) return
    hasLoadedUserDetailsRef.current = true

    let mounted = true
    const fetchUserFromServer = async () => {
      try {
        // Try single-user endpoint first; fallback to get-users.php if response shape differs
        const endpoints = [`${API_BASE}get-user.php`, `${API_BASE}get-users.php`]

        for (const ep of endpoints) {
          try {
            const resp = await axios.get(ep, { params: { user_id: userId }, timeout: 8000 })
            const payload = resp.data
            // normalize: many endpoints return { user: {...} } or { users: [...]} or direct object
            let serverUser = null
            if (payload?.user) serverUser = payload.user
            else if (Array.isArray(payload?.users))
              serverUser = payload.users.find((u) => String(u.user_id) === String(userId))
            else if (payload?.users && payload.users.length === 1) serverUser = payload.users[0]
            else if (payload?.data && Array.isArray(payload.data))
              serverUser = payload.data.find((u) => String(u.user_id) === String(userId))
            else if (payload && payload.user_id && String(payload.user_id) === String(userId))
              serverUser = payload
            if (serverUser) {
              // update state + localStorage so dashboard shows new aarogyadootUserId immediately
              if (mounted) {
                setUserDetails((prev) => ({ ...prev, ...serverUser }))
                try {
                  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
                  userInfo.extraDetails = { ...userInfo.extraDetails, ...serverUser }
                  localStorage.setItem('userInfo', JSON.stringify(userInfo))
                } catch (e) {
                  // ignore localStorage errors
                }
              }
              break
            }
          } catch (e) {
            // try next endpoint
            continue
          }
        }
      } catch (e) {
        // ignore
      }
    }

    fetchUserFromServer()

    return () => {
      mounted = false
    }
  }, [userId, hasValidAarogyadootUserId])
  // ...existing code... = userDetails.user_id

  useEffect(() => {
    if (!userId) return

    let active = true

    const fetchFamilyMembers = async () => {
      try {
        const response = await axios.get(`${API_BASE}get-user-family-members.php`, {
          params: { user_id: userId },
        })

        if (active && response.data?.status === 'success' && Array.isArray(response.data.familyMembers)) {
          const normalizedFamilyMembers = response.data.familyMembers.map((member) => ({
            ...member,
            profilePic: member.profilePic || member.profile_pic || '',
          }))

          setFamilyMembers(normalizedFamilyMembers)
          localStorage.setItem(`familyMembers_${userId}`, JSON.stringify(normalizedFamilyMembers))
          return
        }
      } catch (error) {
        console.error('Failed to fetch family members from server:', error)
      }

      if (active) {
        const savedFamily = JSON.parse(localStorage.getItem(`familyMembers_${userId}`) || '[]')
        setFamilyMembers(savedFamily)
      }
    }

    fetchFamilyMembers()

    return () => {
      active = false
    }
  }, [userId])

  useEffect(() => {
    if (!userId) return
    localStorage.setItem(`familyMembers_${userId}`, JSON.stringify(familyMembers))
  }, [familyMembers, userId])

  useEffect(() => {
    if (!userId) return
    const savedDocuments = JSON.parse(sessionStorage.getItem(`medicalDocuments_${userId}`) || '[]')
    setMedicalDocuments(savedDocuments)
  }, [userId])

  useEffect(() => {
    if (!userId) return
    sessionStorage.setItem(`medicalDocuments_${userId}`, JSON.stringify(medicalDocuments))
  }, [medicalDocuments, userId])

  useEffect(() => {
    if (!userId) return

    setPatientFacilities((prev) => {
      if (
        prev.billAmount ||
        prev.relation ||
        prev.hospitalName ||
        prev.hospitalPhone ||
        prev.hospitalImage ||
        prev.hospitalBillPhoto ||
        prev.upiScannerPhoto
      ) {
        return prev
      }

      return {
        patientName: userDetails.patientName || '',
        billAmount: userDetails.billAmount || '',
        relation: userDetails.relation || 'Self',
        patientImage: userDetails.patientImage || null,
        hospitalName: userDetails.hospitalName || '',
        hospitalPhone: userDetails.hospitalPhone || '',
        hospitalBillPhoto: userDetails.hospitalBillPhoto || null,
        upiScannerPhoto: userDetails.upiScannerPhoto || null,
      }
    })
  }, [
    userId,
    userDetails.patientName,
    userDetails.billAmount,
    userDetails.relation,
    userDetails.patientImage,
    userDetails.hospitalName,
    userDetails.hospitalPhone,
    userDetails.hospitalBillPhoto,
    userDetails.upiScannerPhoto,
  ])

  useEffect(() => {
    if (!userId) return
    fetchPatientFacilities()
  }, [userId, hasValidAarogyadootUserId])

  useEffect(() => {
    if (!hasValidAarogyadootUserId && activeTab === 'facilities') {
      setActiveTab('details')
    }
  }, [activeTab, hasValidAarogyadootUserId])

  const fetchVendorServices = async () => {
    console.log('🔍 Starting vendor fetch...')

    try {
      // Use absolute URLs to PHP API endpoints
      const endpoints = [
        `${API_BASE}get-vendors.php`,
        `${API_BASE}get-all-vendors.php`,
        `${API_BASE}get-vendors-simple.php`,
      ]

      let vendorsData = null
      let lastResponse = null
      let lastError = null

      for (const endpoint of endpoints) {
        try {
          console.log('📡 Trying endpoint:', endpoint)

          const response = await axios.get(endpoint, {
            params: { page: 1 },
            timeout: 10000,
          })

          lastResponse = response.data
          console.log('✅ Response status:', response.status)
          console.log('✅ Full response:', JSON.stringify(response.data, null, 2))

          // Extract vendors from response - try different structures
          if (response.data?.vendors && Array.isArray(response.data.vendors)) {
            vendorsData = response.data.vendors
            console.log('✅ Found vendors in response.data.vendors')
          } else if (response.data?.data && Array.isArray(response.data.data)) {
            vendorsData = response.data.data
            console.log('✅ Found vendors in response.data.data')
          } else if (Array.isArray(response.data)) {
            vendorsData = response.data
            console.log('✅ response.data is directly an array')
          }

          console.log('🔍 Extracted vendorsData:', vendorsData)
          console.log('🔍 Is array?', Array.isArray(vendorsData))
          console.log('🔍 Length:', vendorsData?.length)

          if (vendorsData && Array.isArray(vendorsData) && vendorsData.length > 0) {
            console.log('✅✅✅ SUCCESS! Got vendors! Count:', vendorsData.length)
            console.log('📋 First vendor:', vendorsData[0])
            break
          } else {
            console.log('⚠️ No vendors found in this endpoint')
          }
        } catch (error) {
          console.error('❌ Endpoint error for:', endpoint)
          console.error('Status:', error.response?.status)
          console.error('Error message:', error.message)
          console.error('Error response:', error.response?.data)
          lastError = error
          continue
        }
      }

      if (vendorsData && Array.isArray(vendorsData) && vendorsData.length > 0) {
        console.log('✅✅✅ PROCESSING', vendorsData.length, 'vendors')
        console.log('📋 First vendor full object:', JSON.stringify(vendorsData[0], null, 2))
        console.log('📋 Vendor fields:', Object.keys(vendorsData[0]))

        // Group vendors by vendorType
        const serviceMap = {}
        vendorsData.forEach((vendor, index) => {
          const type = vendor.vendorType || vendor.type || 'Healthcare'
          console.log(`Vendor ${index}: type="${type}", name="${vendor.vendorFirmName}"`)

          if (!serviceMap[type]) {
            serviceMap[type] = { name: type, count: 0, vendors: [] }
          }
          serviceMap[type].count += 1
          serviceMap[type].vendors.push(vendor)
        })

        const servicesList = Object.values(serviceMap)
        console.log('✅✅✅ GROUPED INTO', servicesList.length, 'CATEGORIES')
        console.log(
          '📊 Categories:',
          servicesList.map((s) => `${s.name} (${s.vendors.length})`),
        )

        setVendors(servicesList)
        console.log('✅ State updated with vendors!')
        return
      }

      console.log('❌❌❌ NO VENDORS FOUND - SHOWING EMPTY')
      console.log('Last successful response:', lastResponse)
      console.log('Last error:', lastError?.message)
      setVendors([])
    } catch (error) {
      console.error('❌ Fatal error:', error.message)
      console.error('Stack:', error.stack)
      setVendors([])
    }
  }

  const fetchAcceptedAppointments = async () => {
    const currentUserId = userDetails.user_id

    if (!currentUserId) {
      setAcceptedAppointments([])
      return
    }

    setAppointmentsLoading(true)

    try {
      const response = await axios.post(
        `${API_BASE}get-appointments.php`,
        { user_id: parseInt(currentUserId) },
        { headers: { 'Content-Type': 'application/json' } },
      )

      const appointments = Array.isArray(response.data?.appointments)
        ? response.data.appointments
        : Array.isArray(response.data)
          ? response.data
          : []

      setAcceptedAppointments(
        appointments.filter((appointment) => appointment.status === 'Confirmed'),
      )
    } catch (error) {
      console.error('Failed to fetch user appointments:', error)
      setAcceptedAppointments([])
    } finally {
      setAppointmentsLoading(false)
    }
  }

  // Commented out - Using fallback vendors for faster loading
  // const fetchVendorsFromBackend = async () => {
  //   try {
  //     const token = localStorage.getItem('authToken')
  //     const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost/aarogyadoot/api/'
  //
  //     console.log('📡 Fetching vendors from:', `${apiUrl}vendors/list.php`)
  //
  //     const response = await axios.get(`${apiUrl}vendors/list.php`, {
  //       headers: {
  //         'Authorization': `Bearer ${token}`,
  //         'Content-Type': 'application/json'
  //       }
  //     })
  //
  //     if (response.data.success && response.data.data) {
  //       console.log('✅ Vendors fetched successfully:', response.data.data)
  //       setVendors(response.data.data)
  //     } else {
  //       console.log('⚠️ No vendors in response, using fallback')
  //       setFallbackVendors()
  //     }
  //   } catch (error) {
  //     console.error('❌ Vendors fetch error:', error.message)
  //     setFallbackVendors()
  //   }
  // }

  // Removed fallback vendors - only show real data from API
  const setFallbackVendors = () => {
    // Intentionally empty - do not use fallback
    console.log('No vendors available')
  }

  // Extract data directly from userDetails
  const firstName = userDetails.firstName || 'Guest User'
  const lastName = userDetails.lastName || ''
  const fullName = `${firstName} ${lastName}`.trim() || 'Guest User'

  // Display the database card number on the dashboard.
  // Does NOT change on reload - stored in database
  const userAutoId = userDetails.aarogyadootCardNumber || userDetails.aarogyadootUserId || 'Not Available'
  const memberCardNumber =
    userDetails?.AarogyadootmemberId &&
    userDetails.AarogyadootmemberId !== '0' &&
    userDetails.AarogyadootmemberId !== ''
      ? userDetails.AarogyadootmemberId
      : 'NO'
  const email = userDetails.email || 'Not Provided'
  const mobile = userDetails.mobileNumber || 'Not Provided'
  const dob = userDetails.dateOfBirth || 'Not Provided'
  const address = userDetails.addressLine1 || 'Not Provided'

  // Get joined date from added_at field
  const formatJoinedDate = (dateString) => {
    if (!dateString) return 'Not Available'
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return 'Not Available'
    }
  }

  const joinedDate = formatJoinedDate(userDetails.added_at)

  // Calculate age from DOB
  const calculateAge = (dateString) => {
    if (!dateString || dateString === 'Not Provided') return 'N/A'
    try {
      const birthDate = new Date(dateString)
      const today = new Date()
      let age = today.getFullYear() - birthDate.getFullYear()
      const monthDiff = today.getMonth() - birthDate.getMonth()
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--
      }
      return age > 0 ? age : 'N/A'
    } catch {
      return 'N/A'
    }
  }

  const age = calculateAge(dob)

  // Format location
  const getLocation = () => {
    const parts = []
    if (userDetails.city) parts.push(userDetails.city)
    if (userDetails.district) parts.push(userDetails.district)
    if (userDetails.state) parts.push(userDetails.state)
    return parts.length > 0 ? parts.join(', ') : userDetails.addressLine1 || 'Not Provided'
  }

  const userLocation = getLocation()

  // Payment status
  const paymentStatus = userDetails.paymentStatus || 'Unpaid'
  const accountStatus = userDetails.accountStatus || 'Active'
  const normalizedPaymentStatus = String(paymentStatus).trim().toLowerCase()
  const paymentAmount = Number(userDetails.razorpay_amount || 15000)
  const paymentDate = userDetails.razorpay_payment_date || userDetails.added_at || new Date().toISOString()
  const hasPaymentReceipt =
    normalizedPaymentStatus === 'paid' && Boolean(userDetails.razorpay_payment_id)

  const formatPaymentDate = (dateString) => {
    if (!dateString) return 'Not Available'

    try {
      return new Date(dateString).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata',
      })
    } catch {
      return dateString
    }
  }

  const handleDownloadPaymentReceipt = () => {
    if (!hasPaymentReceipt) {
      alert('Payment receipt is available only after successful Razorpay payment.')
      return
    }

    const pdfDoc = generateInvoicePDF({
      orderId: userDetails.razorpay_order_id || 'Not Available',
      paymentId: userDetails.razorpay_payment_id,
      amount: paymentAmount,
      userRole: userDetails.userRole || 'user',
      firstName,
      lastName,
      email,
      mobileNumber: mobile,
      paymentDate,
      memberId: userDetails.aarogyadootMemberId,
      memberName: userDetails.memberName,
    })

    downloadPDF(pdfDoc, userDetails.razorpay_payment_id)
  }

  const getPaymentBadge = (status) => {
    const statusMap = {
      Paid: 'success',
      Pending: 'warning',
      Expired: 'danger',
    }
    return statusMap[status] || 'secondary'
  }

  const getAccountBadge = (status) => {
    return status === 'Active' ? 'success' : 'danger'
  }

  const extractAppointmentTime = (details = '') => {
    const match = String(details).match(/Time:\s*([^|]+)/i)
    return match ? match[1].trim() : 'Not provided'
  }

  const extractAppointmentNotes = (details = '') => {
    const match = String(details).match(/Notes:\s*([^|]+)/i)
    return match ? match[1].trim() : ''
  }

  const extractRescheduleReason = (details = '') => {
    const match = String(details).match(/Reschedule Reason:\s*([^|]+)/i)
    return match ? match[1].trim() : ''
  }

  const formatAppointmentDate = (dateString) => {
    if (!dateString) return 'Not provided'

    try {
      return new Date(dateString).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    } catch (error) {
      return dateString
    }
  }

  // Booking modal handlers
  const openBookingModal = (vendor) => {
    setSelectedVendor(vendor)
    setShowBookingModal(true)
    setBookingError('')
    setBookingSuccess('')
    setBookingData({
      patientName: fullName,
      relation: 'Self',
      appointmentDate: '',
      appointmentTime: '',
      symptoms: '',
      notes: '',
    })
  }

  const closeBookingModal = () => {
    setShowBookingModal(false)
    setSelectedVendor(null)
    setBookingError('')
    setBookingSuccess('')
  }

  const handleBookingInputChange = (e) => {
    const { name, value } = e.target
    setBookingData((prev) => {
      if (name === 'relation') {
        const nextPatientName = getFamilyMemberName(value)

        return {
          ...prev,
          relation: value,
          patientName: nextPatientName,
        }
      }

      return {
        ...prev,
        [name]: value,
      }
    })
  }

  const handleBookAppointment = async (e) => {
    e.preventDefault()

    if (!bookingData.appointmentDate) {
      setBookingError('Please select an appointment date')
      return
    }

    const normalizedRelation = (bookingData.relation || '').trim()
    if (!normalizedRelation) {
      setBookingError('Please select relation')
      return
    }

    const normalizedPatientName =
      normalizedRelation === 'Self'
        ? fullName
        : (bookingData.patientName || '').trim()

    if (!normalizedPatientName) {
      setBookingError('Please enter patient name')
      return
    }

    if (!bookingData.appointmentTime) {
      setBookingError('Please select an appointment time')
      return
    }

    if (!selectedVendor || !selectedVendor.vendor_id) {
      setBookingError('Vendor information missing')
      return
    }

    const userId = userDetails.user_id
    if (!userId) {
      setBookingError('User information not found. Please login again.')
      return
    }

    setIsBooking(true)
    setBookingError('')

    try {
      // Use absolute API URL
      const apiUrl = `${API_BASE}create-appointment.php`

      const payload = {
        vendor_id: parseInt(selectedVendor.vendor_id),
        formData: {
          appointmentUserId: parseInt(userId),
          appointmentDetails: bookingData.symptoms || 'General Checkup',
          appointmentPatientName: normalizedPatientName,
          appointmentRelation: normalizedRelation,
          appointmentDate: bookingData.appointmentDate,
          appointmentTime: bookingData.appointmentTime,
          appointmentNotes: bookingData.notes,
          appointmentStatus: 'Pending',
        },
      }

      console.log('📅 Booking Appointment with payload:', payload)

      const response = await axios.post(apiUrl, payload, {
        headers: { 'Content-Type': 'application/json' },
      })

      console.log('✅ Appointment booking response:', response.data)

      if (response.data.status === 'success' || response.data.success) {
        setBookingSuccess('✅ Appointment booked successfully!')
        fetchAcceptedAppointments()
        setTimeout(() => {
          closeBookingModal()
          setBookingSuccess('')
        }, 2000)
      } else {
        setBookingError(response.data.message || 'Failed to book appointment. Please try again.')
      }
    } catch (error) {
      console.error('❌ Appointment booking error:', error.message)
      setBookingError(
        error.response?.data?.message || 'Error booking appointment. Please try again.',
      )
    } finally {
      setIsBooking(false)
    }
  }

  const handleSaveChanges = async () => {
    try {
      // Prepare updated user data
      const updatedData = {
        firstName: editableFields.fullName?.split(' ')[0] || userDetails.firstName,
        lastName: editableFields.fullName?.split(' ').slice(1).join(' ') || userDetails.lastName,
        email: editableFields.email || userDetails.email,
        mobileNumber: editableFields.mobile || userDetails.mobileNumber,
        dateOfBirth: editableFields.dob || userDetails.dateOfBirth,
        city: editableFields.location?.split(',')[0]?.trim() || userDetails.city,
        district: editableFields.location?.split(',')[1]?.trim() || userDetails.district,
        addressLine1: editableFields.address || userDetails.addressLine1,
      }

      // Update local state first
      setUserDetails({
        ...userDetails,
        ...updatedData,
      })

      // Update localStorage
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
      if (userInfo.extraDetails) {
        userInfo.extraDetails = {
          ...userInfo.extraDetails,
          ...updatedData,
        }
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
      }

      // Clear editable fields and exit edit mode
      setEditableFields({})
      setIsEditing(false)

      // Show success message
      alert('✅ Profile updated successfully!')
    } catch (error) {
      console.error('❌ Error saving changes:', error)
      alert('❌ Failed to save changes. Please try again.')
    }
  }

  const getFileDisplayName = (fileOrPath) => {
    if (!fileOrPath) return ''
    if (typeof fileOrPath === 'string') {
      return fileOrPath.split('/').pop() || fileOrPath
    }
    return fileOrPath.name || ''
  }

  const normalizeHospitalPhone = (value) => {
    const digitsOnly = String(value || '').replace(/\D/g, '')
    if (digitsOnly.length > 10) {
      return digitsOnly.slice(-10)
    }
    return digitsOnly
  }

  const fetchPatientFacilities = async () => {
    if (!userId) return

    try {
      setIsLoadingFacilities(true)
      const response = await axios.get(`${API_BASE}get-user-patients.php`, {
        params: {
          page: 1,
          user_id: userId,
        },
      })

      setPatientFacilitiesRecords(response.data?.users || [])
    } catch (error) {
      console.error('❌ Error loading patient facilities:', error)
      setPatientFacilitiesRecords([])
    } finally {
      setIsLoadingFacilities(false)
    }
  }

  const handlePatientFacilitiesInputChange = (e) => {
    const { name, value } = e.target
    setPatientFacilities((prev) => {
      if (name === 'relation') {
        const nextPatientName = getFamilyMemberName(value)
        return {
          ...prev,
          relation: value,
          patientName: nextPatientName,
        }
      }
      return {
        ...prev,
        [name]: value,
      }
    })
  }

  const handleEditFacilityRecord = (record) => {
    setEditingFacilitiesUserId(record.aarogyadootUserId || record.user_id)
    setPatientFacilitiesFormKey((prev) => prev + 1)
      setPatientFacilities({
        patientName: record.patientName || '',
        billAmount: record.billAmount || '',
        relation: record.relation || 'Self',
        patientImage: record.patientImage || null,
        hospitalName: record.hospitalName || '',
        hospitalPhone: normalizeHospitalPhone(record.hospitalPhone || ''),
        hospitalBillPhoto: record.hospitalBillPhoto || null,
        upiScannerPhoto: record.upiScannerPhoto || null,
      })
    setActiveTab('facilities')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSavePatientFacilities = async () => {
    if (!userId) {
      alert('User ID not found. Please log in again.')
      return
    }

    if (!hasValidAarogyadootUserId) {
      alert('Patient Facilities are available only after admin approval and User ID assignment.')
      return
    }

    if (!patientFacilities.hospitalName) {
      alert('Please enter hospital name')
      return
    }

    if (!patientFacilities.hospitalPhone) {
      alert('Please enter hospital phone number')
      return
    }

    if (String(patientFacilities.hospitalPhone).length !== 10) {
      alert('Hospital phone number must be exactly 10 digits.')
      return
    }

    if (
      !patientFacilities.patientImage &&
      !patientFacilities.hospitalBillPhoto &&
      !patientFacilities.upiScannerPhoto
    ) {
      alert('Please upload at least one document (Patient Image, Hospital Bill, or UPI Scanner)')
      return
    }

    const currentUserInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
    const currentDetails = currentUserInfo.extraDetails || userDetails || {}

    const formData = new FormData()
    const fieldsToSend = {
      user_id: userId,
      patientName: patientFacilities.patientName || '',
      billAmount: patientFacilities.billAmount || '',
      relation: patientFacilities.relation || 'Self',
      hospitalName: patientFacilities.hospitalName || '',
      hospitalPhone: `+91${normalizeHospitalPhone(patientFacilities.hospitalPhone)}`,
    }

    Object.entries(fieldsToSend).forEach(([key, value]) => {
      formData.append(key, value ?? '')
    })

    if (patientFacilities.patientImage instanceof File) {
      formData.append('patientImage', patientFacilities.patientImage)
    }
    if (patientFacilities.hospitalBillPhoto instanceof File) {
      formData.append('hospitalBillPhoto', patientFacilities.hospitalBillPhoto)
    }
    if (patientFacilities.upiScannerPhoto instanceof File) {
      formData.append('upiScannerPhoto', patientFacilities.upiScannerPhoto)
    }

    try {
      setIsSavingFacilities(true)
      const response = await axios.post(`${API_BASE}save-patient-facilities.php`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      if (response.data?.status === 'success') {
        const updatedDetails = response.data.extraDetails || {}
        setUserDetails((prev) => ({ ...prev, ...updatedDetails }))
        setPatientFacilities({
          patientName: '',
          billAmount: '',
          relation: 'Self',
          hospitalName: '',
          hospitalPhone: '',
          patientImage: null,
          hospitalBillPhoto: null,
          upiScannerPhoto: null,
        })

        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}')
        userInfo.extraDetails = { ...(userInfo.extraDetails || {}), ...updatedDetails }
        localStorage.setItem('userInfo', JSON.stringify(userInfo))
        setEditingFacilitiesUserId(null)
        setPatientFacilitiesFormKey((prev) => prev + 1)
        await fetchPatientFacilities()

        alert('Patient facilities information saved successfully!')
      } else {
        alert(response.data?.message || 'Failed to save patient facilities.')
      }
    } catch (error) {
      console.error('❌ Error saving patient facilities:', error)
      const serverMessage =
        typeof error.response?.data === 'string'
          ? error.response.data
          : error.response?.data?.message

      alert(serverMessage || 'Failed to save patient facilities.')
    } finally {
      setIsSavingFacilities(false)
    }
  }

  if (isLoading) {
    return (
      <div>
        <AppSidebar navigation={navigation} />
        <div className="wrapper d-flex flex-column min-vh-100">
          <AppHeader />
          <div
            className="body flex-grow-1"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f8f9fa',
            }}
          >
            <div className="text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="sr-only">Loading...</span>
              </div>
              <p className="mt-3 text-muted">Loading your dashboard...</p>
            </div>
          </div>
          <AppFooter />
        </div>
      </div>
    )
  }

  return (
    <div>
      <AppSidebar navigation={navigation} />
      <div className="wrapper d-flex flex-column min-vh-100">
        <AppHeader />
        <div className="body flex-grow-1">
          <div
            className="container-fluid py-4"
            style={{ background: '#f8f9fa', minHeight: '100vh' }}
          >
            {/* USER HEADER CARD */}
            <div
              className="card p-4 mb-4"
              style={{
                borderLeft: '5px solid #17a2b8',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              }}
            >
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h2 className="mb-1 text-white">Welcome, {fullName}</h2>
                  <p className="text-white-50 mb-0">Your AarogyaDoot Health Dashboard</p>
                </div>
                <div className="d-flex gap-2">
                  <button
                    className="btn btn-light btn-sm"
                    onClick={() => navigate('/edit-profile')}
                    style={{ padding: '8px 16px' }}
                  >
                    ✏️ Edit Profile
                  </button>
                  <span className={`badge badge-${getAccountBadge(accountStatus)} p-2`}>
                    {accountStatus}
                  </span>
                </div>
              </div>
            </div>

            {/* TABS NAVIGATION */}
            <div className="card mb-4" style={{ borderRadius: '8px', overflow: 'visible' }}>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  borderBottom: '2px solid #e5e7eb',
                  background: '#f8fafc',
                }}
              >
                <button
                  onClick={() => handleTabChange('details')}
                  style={{
                    flex: '1 1 150px',
                    padding: '14px 24px',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    color: activeTab === 'details' ? 'rgba(13, 180, 185, 1)' : '#64748b',
                    borderBottom:
                      activeTab === 'details' ? '3px solid rgba(13, 180, 185, 1)' : 'none',
                    background: activeTab === 'details' ? '#ffffff' : '#f8fafc',
                    transition: 'all 0.3s ease',
                    border: 'none',
                  }}
                  className="tab-btn"
                >
                  📋 View Details
                </button>
                <button
                  onClick={() => handleTabChange('card')}
                  style={{
                    flex: '1 1 150px',
                    padding: '14px 24px',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    color: activeTab === 'card' ? 'rgba(13, 180, 185, 1)' : '#64748b',
                    borderBottom: activeTab === 'card' ? '3px solid rgba(13, 180, 185, 1)' : 'none',
                    background: activeTab === 'card' ? '#ffffff' : '#f8fafc',
                    transition: 'all 0.3s ease',
                    border: 'none',
                  }}
                  className="tab-btn"
                >
                  🎫 User Card
                </button>
                <button
                  onClick={() => handleTabChange('family')}
                  style={{
                    flex: '1 1 150px',
                    padding: '14px 24px',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    color: activeTab === 'family' ? 'rgba(13, 180, 185, 1)' : '#64748b',
                    borderBottom:
                      activeTab === 'family' ? '3px solid rgba(13, 180, 185, 1)' : 'none',
                    background: activeTab === 'family' ? '#ffffff' : '#f8fafc',
                    transition: 'all 0.3s ease',
                    border: 'none',
                  }}
                >
                  👨‍👩‍👧‍👦 Add Family Member
                </button>
                <button
                  onClick={() => handleTabChange('receipt')}
                  style={{
                    flex: '1 1 150px',
                    padding: '14px 24px',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    color: activeTab === 'receipt' ? 'rgba(13, 180, 185, 1)' : '#64748b',
                    borderBottom:
                      activeTab === 'receipt' ? '3px solid rgba(13, 180, 185, 1)' : 'none',
                    background: activeTab === 'receipt' ? '#ffffff' : '#f8fafc',
                    transition: 'all 0.3s ease',
                    border: 'none',
                  }}
                >
                  Payment Receipt
                </button>
                {/* <button
                  onClick={() => handleTabChange('documents')}
                  style={{
                    flex: '1 1 150px',
                    padding: '14px 24px',
                    fontWeight: '600',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    color: activeTab === 'documents' ? 'rgba(13, 180, 185, 1)' : '#64748b',
                    borderBottom:
                      activeTab === 'documents' ? '3px solid rgba(13, 180, 185, 1)' : 'none',
                    background: activeTab === 'documents' ? '#ffffff' : '#f8fafc',
                    transition: 'all 0.3s ease',
                    border: 'none',
                  }}
                >
                  📄 Medical Docs
                </button> */}
                {hasValidAarogyadootUserId && (
                  <button
                    onClick={() => handleTabChange('facilities')}
                    style={{
                      flex: '1 1 150px',
                      padding: '14px 24px',
                      fontWeight: '600',
                      fontSize: '0.95rem',
                      cursor: 'pointer',
                      color: activeTab === 'facilities' ? 'rgba(13, 180, 185, 1)' : '#64748b',
                      borderBottom:
                        activeTab === 'facilities' ? '3px solid rgba(13, 180, 185, 1)' : 'none',
                      background: activeTab === 'facilities' ? '#ffffff' : '#f8fafc',
                      transition: 'all 0.3s ease',
                      border: 'none',
                    }}
                  >
                    🏥 Patient Facilities
                  </button>
                )}
              </div>
            </div>

            {/* TAB CONTENT - DETAILS */}
            {activeTab === 'details' && (
              <>
                <div style={{ marginBottom: '40px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '30px',
                    }}
                  >
                    <h4
                      style={{ fontSize: '1.6rem', fontWeight: '600', color: '#2c3e50', margin: 0 }}
                    >
                      👤 User Details & Information
                    </h4>
                    <button
                      onClick={() => {
                        if (isEditing) {
                          handleSaveChanges()
                        } else {
                          setIsEditing(true)
                        }
                      }}
                      style={{
                        padding: '10px 20px',
                        background: isEditing
                          ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                          : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                      }}
                    >
                      {isEditing ? '✓ Save Changes' : '✏️ Edit Profile'}
                    </button>
                  </div>

                  <div
                    style={{
                      marginBottom: '24px',
                      padding: '20px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)',
                      border: '1px solid #bbf7d0',
                      boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                        marginBottom: acceptedAppointments.length > 0 ? '16px' : '0',
                      }}
                    >
                      <div>
                        <h5 style={{ margin: 0, color: '#166534', fontWeight: '700' }}>
                          Confirmed Appointments
                        </h5>
                        {/* <p style={{ margin: '6px 0 0', color: '#4b5563', fontSize: '0.95rem' }}>
                          Appointments appear here after the vendor accepts them.
                        </p> */}
                      </div>
                      <div
                        style={{
                          padding: '8px 14px',
                          borderRadius: '999px',
                          background: '#dcfce7',
                          color: '#166534',
                          fontWeight: '700',
                        }}
                      >
                        {acceptedAppointments.length} Confirmed
                      </div>
                    </div>

                    {appointmentsLoading ? (
                      <p style={{ margin: 0, color: '#64748b' }}>Loading appointments...</p>
                    ) : acceptedAppointments.length > 0 ? (
                      <div className="row g-3">
                        {acceptedAppointments.map((appointment) => (
                          <div
                            key={appointment.vendor_service_appointment_id}
                            className="col-12 col-lg-6"
                          >
                            <div
                              style={{
                                padding: '16px',
                                borderRadius: '10px',
                                background: '#ffffff',
                                border: '1px solid #d1fae5',
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  gap: '12px',
                                  flexWrap: 'wrap',
                                  marginBottom: '10px',
                                }}
                              >
                                <strong style={{ color: '#1f2937' }}>
                                  {appointment.vendorFirmName ||
                                    appointment.vendorName ||
                                    'Selected Vendor'}
                                </strong>
                                <span
                                  style={{
                                    padding: '4px 10px',
                                    borderRadius: '999px',
                                    background: '#dcfce7',
                                    color: '#166534',
                                    fontSize: '0.85rem',
                                    fontWeight: '700',
                                  }}
                                >
                                  {appointment.status}
                                </span>
                              </div>
                              <p style={{ margin: '0 0 6px', color: '#475569' }}>
                                Date: {formatAppointmentDate(appointment.appointment_date)}
                              </p>
                              <p style={{ margin: '0 0 6px', color: '#475569' }}>
                                Time: {extractAppointmentTime(appointment.details)}
                              </p>
                              <p style={{ margin: '0', color: '#475569' }}>
                                Reason: {appointment.details?.split('|')[0]?.trim() || 'General Checkup'}
                              </p>
                              {extractRescheduleReason(appointment.details) && (
                                <p style={{ margin: '8px 0 0', color: '#b45309', fontWeight: '600' }}>
                                  Reschedule Reason: {extractRescheduleReason(appointment.details)}
                                </p>
                              )}
                              {extractAppointmentNotes(appointment.details) && (
                                <p style={{ margin: '8px 0 0', color: '#475569' }}>
                                  Notes: {extractAppointmentNotes(appointment.details)}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p style={{ margin: 0, color: '#64748b' }}>
                        No confirmed appointments yet. Book an appointment from the Vendors tab and
                        wait for the vendor to accept it.
                      </p>
                    )}
                  </div>

                  <div className="row g-3" style={{ rowGap: '20px', padding: '10px' }}>
                    {/* AarogyaDoot User ID (Auto-generated) */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)',
                          borderLeft: '4px solid #667eea',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#667eea',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          🆔 Your User ID
                        </p>
                        <p
                          style={{
                            fontSize: '1.2rem',
                            color: '#667eea',
                            fontWeight: '800',
                            margin: '0',
                            fontFamily: 'monospace',
                          }}
                        >
                          {userAutoId}
                        </p>
                      </div>
                    </div>

                    {/* Full Name - Editable */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%)',
                          borderLeft: '4px solid #4facfe',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#4facfe',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          👤 Full Name
                        </p>
                        {isEditing ? (
                          <input
                            type="text"
                            value={editableFields.fullName || fullName}
                            onChange={(e) =>
                              setEditableFields({ ...editableFields, fullName: e.target.value })
                            }
                            style={{
                              width: '100%',
                              padding: '8px',
                              border: '2px solid #4facfe',
                              borderRadius: '6px',
                              fontSize: '1rem',
                              fontWeight: '600',
                            }}
                          />
                        ) : (
                          <p
                            style={{
                              fontSize: '1.1rem',
                              color: '#2c3e50',
                              fontWeight: '700',
                              margin: '0',
                            }}
                          >
                            {fullName}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Mobile - Editable */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #fff9e6 0%, #ffffff 100%)',
                          borderLeft: '4px solid #ffa400',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#ffa400',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          📱 Mobile
                        </p>
                        {isEditing && (mobile === 'Not Provided' || !mobile) ? (
                          <input
                            type="text"
                            placeholder="Enter mobile number"
                            value={editableFields.mobile || mobile}
                            onChange={(e) =>
                              setEditableFields({ ...editableFields, mobile: e.target.value })
                            }
                            style={{
                              width: '100%',
                              padding: '8px',
                              border: '2px solid #ffa400',
                              borderRadius: '6px',
                              fontSize: '1rem',
                            }}
                          />
                        ) : (
                          <p
                            style={{
                              fontSize: '1.1rem',
                              color: '#2c3e50',
                              fontWeight: '700',
                              margin: '0',
                            }}
                          >
                            {mobile}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Email - Editable */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #ffe5e7 0%, #ffffff 100%)',
                          borderLeft: '4px solid #ff9a9e',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#ff9a9e',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          📧 Email
                        </p>
                        {isEditing && (email === 'Not Provided' || !email) ? (
                          <input
                            type="email"
                            placeholder="Enter email"
                            value={editableFields.email || email}
                            onChange={(e) =>
                              setEditableFields({ ...editableFields, email: e.target.value })
                            }
                            style={{
                              width: '100%',
                              padding: '8px',
                              border: '2px solid #ff9a9e',
                              borderRadius: '6px',
                              fontSize: '0.9rem',
                            }}
                          />
                        ) : (
                          <p
                            style={{
                              fontSize: '0.9rem',
                              color: '#2c3e50',
                              fontWeight: '600',
                              margin: '0',
                              wordBreak: 'break-word',
                            }}
                          >
                            {email}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Member Card ID */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #fff5f7 0%, #ffffff 100%)',
                          borderLeft: '4px solid #f5576c',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#f5576c',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          🎫 Member Card ID
                        </p>
                        <p
                          style={{
                            fontSize: '1.1rem',
                            color: '#f5576c',
                            fontWeight: '800',
                            margin: '0',
                          }}
                        >
                          {memberCardNumber}
                        </p>
                      </div>
                    </div>

                    {/* Joined Date */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f0fff4 0%, #ffffff 100%)',
                          borderLeft: '4px solid #38ef7d',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#38ef7d',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          📅 Joined Date
                        </p>
                        <p
                          style={{
                            fontSize: '1rem',
                            color: '#38ef7d',
                            fontWeight: '700',
                            margin: '0',
                          }}
                        >
                          {joinedDate}
                        </p>
                      </div>
                    </div>

                    {/* DOB - Editable */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f7f0ff 0%, #ffffff 100%)',
                          borderLeft: '4px solid #764ba2',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#764ba2',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          📅 Date of Birth
                        </p>
                        {isEditing && (dob === 'Not Provided' || !dob) ? (
                          <input
                            type="date"
                            value={editableFields.dob || ''}
                            onChange={(e) =>
                              setEditableFields({ ...editableFields, dob: e.target.value })
                            }
                            style={{
                              width: '100%',
                              padding: '8px',
                              border: '2px solid #764ba2',
                              borderRadius: '6px',
                              fontSize: '0.9rem',
                            }}
                          />
                        ) : (
                          <p
                            style={{
                              fontSize: '0.9rem',
                              color: '#2c3e50',
                              fontWeight: '600',
                              margin: '0',
                            }}
                          >
                            {dob}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Age */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #fff8f0 0%, #ffffff 100%)',
                          borderLeft: '4px solid #f5576c',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#f5576c',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          🎂 Age
                        </p>
                        <p
                          style={{
                            fontSize: '1.2rem',
                            color: '#f5576c',
                            fontWeight: '800',
                            margin: '0',
                          }}
                        >
                          {age} {age !== 'N/A' ? 'years' : ''}
                        </p>
                      </div>
                    </div>

                    {/* Location - Editable */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f0f7ff 0%, #ffffff 100%)',
                          borderLeft: '4px solid #4facfe',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#4facfe',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          📍 Location
                        </p>
                        {isEditing && (userLocation === 'Not Provided' || !userLocation) ? (
                          <input
                            type="text"
                            placeholder="Enter city, state"
                            value={editableFields.location || userLocation}
                            onChange={(e) =>
                              setEditableFields({ ...editableFields, location: e.target.value })
                            }
                            style={{
                              width: '100%',
                              padding: '8px',
                              border: '2px solid #4facfe',
                              borderRadius: '6px',
                              fontSize: '0.9rem',
                            }}
                          />
                        ) : (
                          <p
                            style={{
                              fontSize: '0.9rem',
                              color: '#2c3e50',
                              fontWeight: '700',
                              margin: '0',
                              wordBreak: 'break-word',
                            }}
                          >
                            {userLocation}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Address - Editable */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f0fff4 0%, #ffffff 100%)',
                          borderLeft: '4px solid #38a050',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#38a050',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          🏠 Address
                        </p>
                        {isEditing && (address === 'Not Provided' || !address) ? (
                          <textarea
                            placeholder="Enter your address"
                            value={editableFields.address || address}
                            onChange={(e) =>
                              setEditableFields({ ...editableFields, address: e.target.value })
                            }
                            rows="2"
                            style={{
                              width: '100%',
                              padding: '8px',
                              border: '2px solid #38a050',
                              borderRadius: '6px',
                              fontSize: '0.9rem',
                              fontFamily: 'inherit',
                            }}
                          />
                        ) : (
                          <p
                            style={{
                              fontSize: '0.85rem',
                              color: '#2c3e50',
                              fontWeight: '600',
                              margin: '0',
                              wordBreak: 'break-word',
                            }}
                          >
                            {address}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Payment Status */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f0fff4 0%, #ffffff 100%)',
                          borderLeft: '4px solid #38ef7d',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#38ef7d',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          💳 Payment
                        </p>
                        <div
                          style={{
                            display: 'inline-block',
                            padding: '8px 16px',
                            borderRadius: '20px',
                            fontSize: '0.9rem',
                            fontWeight: '700',
                            backgroundColor: paymentStatus === 'Paid' ? '#d4edda' : '#fff3cd',
                            color: paymentStatus === 'Paid' ? '#155724' : '#856404',
                          }}
                        >
                          {paymentStatus === 'Paid' ? '✓ Paid' : '⏳ ' + paymentStatus}
                        </div>
                      </div>
                    </div>

                    {/* Account Status */}
                    <div className="col-12 col-sm-6 col-lg-4">
                      <div
                        style={{
                          padding: '16px',
                          background: 'linear-gradient(135deg, #f8f9ff 0%, #ffffff 100%)',
                          borderLeft: '4px solid #667eea',
                          borderRadius: '8px',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
                        }}
                      >
                        <p
                          style={{
                            fontSize: '0.75rem',
                            color: '#667eea',
                            fontWeight: '700',
                            marginBottom: '8px',
                            textTransform: 'uppercase',
                          }}
                        >
                          🔐 Status
                        </p>
                        <div
                          style={{
                            display: 'inline-block',
                            padding: '8px 16px',
                            borderRadius: '20px',
                            fontSize: '0.9rem',
                            fontWeight: '700',
                            backgroundColor: accountStatus === 'Active' ? '#d4edda' : '#f8d7da',
                            color: accountStatus === 'Active' ? '#155724' : '#721c24',
                          }}
                        >
                          {accountStatus === 'Active' ? '🟢 Active' : '🔴 ' + accountStatus}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

              </>
            )}

            {/* TAB CONTENT - VENDORS */}
            {activeTab === 'vendors' && (
              <>
                {/* HEALTHCARE PROVIDERS CARD - REAL VENDORS */}
                <div className="card p-4">
                  <div
                    className="card-header border-bottom pb-3 mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3"
                    style={{ border: 'none' }}
                  >
                    <h4 className="mb-0">
                      🏥 Healthcare Providers (
                      {vendors.reduce((sum, service) => {
                        const searchLower = vendorSearchString.toLowerCase().trim()
                        const categoryMatchesSearch =
                          !vendorSearchString || service.name?.toLowerCase().includes(searchLower)

                        const filteredInService = service.vendors.filter((vendor) => {
                          const matchesSearch =
                            !vendorSearchString ||
                            categoryMatchesSearch ||
                            vendor.vendorFirmName?.toLowerCase().includes(searchLower) ||
                            vendor.vendorName?.toLowerCase().includes(searchLower) ||
                            vendor.city?.toLowerCase().includes(searchLower) ||
                            vendor.taluka?.toLowerCase().includes(searchLower) ||
                            vendor.district?.toLowerCase().includes(searchLower) ||
                            vendor.mobileNumber?.includes(vendorSearchString) ||
                            vendor.aarogyadootVendorId?.toLowerCase().includes(searchLower)

                          const matchesType =
                            vendorTypeFilter === 'All' || vendor.vendorType === vendorTypeFilter

                          return matchesSearch && matchesType
                        })
                        return sum + filteredInService.length
                      }, 0)}
                      )
                    </h4>

                    {/* Search and Filter Controls */}
                    <div className="d-flex gap-2 flex-wrap flex-grow-1 justify-content-end">
                      <div style={{ position: 'relative', minWidth: '200px', flex: '1' }}>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Search by name, ID, city, phone..."
                          value={vendorSearchString}
                          onChange={(e) => setVendorSearchString(e.target.value)}
                          style={{
                            paddingLeft: '35px',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0',
                          }}
                        />
                        <span
                          style={{
                            position: 'absolute',
                            left: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: '#94a3b8',
                          }}
                        >
                          🔍
                        </span>
                      </div>

                      <select
                        className="form-select"
                        style={{ width: 'auto', minWidth: '180px', borderRadius: '8px' }}
                        value={vendorTypeFilter}
                        onChange={(e) => setVendorTypeFilter(e.target.value)}
                      >
                        <option value="All">All Categories</option>
                        {[
                          'General Physician',
                          'Children OPD',
                          'Eyes Hospital',
                          'ENT Hospital',
                          'Dermatologist',
                          'Ayurvedic Clinic',
                          'Pathology',
                          'Sonography / X-Ray / CT Scan',
                          'Medical / Generic',
                          'Govt Yojna',
                          'Ambulance',
                          'Blood Bank',
                          'Speciality Hospital',
                          'Multi-Speciality Hospital',
                          'Multi-Speciality with Yojna',
                        ].map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {vendors && vendors.length > 0 ? (
                    <div>
                      {(() => {
                        const filteredServices = vendors
                          .filter((service) => {
                            const searchLower = vendorSearchString.toLowerCase().trim()
                            const categoryMatchesSearch =
                              !vendorSearchString || service.name?.toLowerCase().includes(searchLower)

                            const matchesType =
                              vendorTypeFilter === 'All' || service.name === vendorTypeFilter
                            const hasMatchingVendors = service.vendors.some((vendor) => {
                              return (
                                !vendorSearchString ||
                                categoryMatchesSearch ||
                                vendor.vendorFirmName?.toLowerCase().includes(searchLower) ||
                                vendor.vendorName?.toLowerCase().includes(searchLower) ||
                                vendor.city?.toLowerCase().includes(searchLower) ||
                                vendor.taluka?.toLowerCase().includes(searchLower) ||
                                vendor.district?.toLowerCase().includes(searchLower) ||
                                vendor.mobileNumber?.includes(vendorSearchString) ||
                                vendor.aarogyadootVendorId?.toLowerCase().includes(searchLower)
                              )
                            })
                            return matchesType && hasMatchingVendors
                          })

                        if (filteredServices.length === 0) {
                          return (
                            <div className="alert alert-info text-center py-5" style={{ borderRadius: '12px' }}>
                              <div style={{ fontSize: '3rem', marginBottom: '15px' }}>🔍</div>
                              <h5 className="mb-2">No healthcare providers found</h5>
                              <p className="text-muted mb-3">
                                We couldn't find any results matching "<strong>{vendorSearchString}</strong>"
                              </p>
                              <button
                                className="btn btn-primary px-4"
                                style={{ borderRadius: '8px' }}
                                onClick={() => {
                                  setVendorSearchString('')
                                  setVendorTypeFilter('All')
                                }}
                              >
                                Reset Search Filters
                              </button>
                            </div>
                          )
                        }

                        return filteredServices.map((service, serviceIndex) => {
                          const serviceConfig = {
                          'General Physician': { icon: '👨‍⚕️', color: '#667eea' },
                          'Children OPD': { icon: '👶', color: '#764ba2' },
                          'Eyes Hospital': { icon: '👁️', color: '#f093fb' },
                          'ENT Hospital': { icon: '👂', color: '#4facfe' },
                          Dermatologist: { icon: '💆', color: '#f5576c' },
                          'Ayurvedic Clinic': { icon: '🌿', color: '#38ef7d' },
                          Pathology: { icon: '🔬', color: '#ff6b9d' },
                          'Sonography / X-Ray / CT Scan': { icon: '🖼️', color: '#fa709a' },
                          'Medical / Generic': { icon: '💊', color: '#ffd700' },
                          'Govt Yojna': { icon: '🏛️', color: '#1e90ff' },
                          Ambulance: { icon: '🚑', color: '#ff4500' },
                          'Blood Bank': { icon: '🩸', color: '#dc143c' },
                          'Speciality Hospital': { icon: '🏥', color: '#667eea' },
                          'Multi-Speciality Hospital': { icon: '🏢', color: '#4169e1' },
                          'Multi-Speciality with Yojna': { icon: '🏛️🏥', color: '#5f7d9e' },
                          Pharmacy: { icon: '💊', color: '#f093fb' },
                          Diagnostic: { icon: '🩺', color: '#f5576c' },
                          Dentist: { icon: '🦷', color: '#fa709a' },
                          Physiotherapy: { icon: '💪', color: '#fee140' },
                          Clinic: { icon: '⚕️', color: '#764ba2' },
                          Hospital: { icon: '🏥', color: '#667eea' },
                          default: { icon: '🏥', color: '#667eea' },
                        }

                        const config = serviceConfig[service.name] || serviceConfig['default']

                        return (
                          <div key={serviceIndex} className="mb-5">
                            {/* Service Type Header */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                marginBottom: '20px',
                                paddingBottom: '15px',
                                borderBottom: `2px solid ${config.color}`,
                              }}
                            >
                              <span style={{ fontSize: '2rem' }}>{config.icon}</span>
                              <div>
                                <h5
                                  style={{
                                    margin: '0',
                                    fontSize: '1.3rem',
                                    fontWeight: '700',
                                    color: config.color,
                                  }}
                                >
                                  {service.name}
                                </h5>
                                <p style={{ margin: '0', fontSize: '0.9rem', color: '#64748b' }}>
                                    {
                                      service.vendors.filter((v) => {
                                        const searchLower = vendorSearchString.toLowerCase().trim()
                                        const catMatch =
                                          !vendorSearchString ||
                                          service.name?.toLowerCase().includes(searchLower)
                                        return (
                                          !vendorSearchString ||
                                          catMatch ||
                                          v.vendorFirmName?.toLowerCase().includes(searchLower) ||
                                          v.vendorName?.toLowerCase().includes(searchLower) ||
                                          v.city?.toLowerCase().includes(searchLower) ||
                                          v.taluka?.toLowerCase().includes(searchLower) ||
                                          v.district?.toLowerCase().includes(searchLower) ||
                                          v.mobileNumber?.includes(vendorSearchString) ||
                                          v.aarogyadootVendorId?.toLowerCase().includes(searchLower)
                                        )
                                      }).length
                                    }{' '}
                                    provider
                                    {service.vendors.length !== 1 ? 's' : ''}
                                  </p>
                              </div>
                            </div>

                            {/* Vendors Grid */}
                            <div className="row g-3" style={{ marginBottom: '20px' }}>
                                  {service.vendors
                                    .filter((vendor) => {
                                      const searchLower = vendorSearchString.toLowerCase()
                                      const categoryMatchesSearch =
                                        !vendorSearchString ||
                                        service.name?.toLowerCase().includes(searchLower)

                                      return (
                                        !vendorSearchString ||
                                        categoryMatchesSearch ||
                                        vendor.vendorFirmName?.toLowerCase().includes(searchLower) ||
                                        vendor.vendorName?.toLowerCase().includes(searchLower) ||
                                        vendor.city?.toLowerCase().includes(searchLower) ||
                                        vendor.taluka?.toLowerCase().includes(searchLower) ||
                                        vendor.district?.toLowerCase().includes(searchLower) ||
                                        vendor.mobileNumber?.includes(vendorSearchString) ||
                                        vendor.aarogyadootVendorId?.toLowerCase().includes(searchLower)
                                      )
                                    })
                                    .map((vendor, vendorIndex) => (
                                      <div key={vendorIndex} className="col-md-6 col-lg-4">
                                        <div
                                          className="card border-0 h-100"
                                    style={{
                                      background:
                                        'linear-gradient(135deg, #f8fafc 0%, #ffffff 100%)',
                                      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                                      transition: 'all 0.3s ease',
                                      cursor: 'pointer',
                                      borderLeft: `4px solid ${config.color}`,
                                      padding: '16px',
                                    }}
                                    onMouseEnter={(e) => {
                                      e.currentTarget.style.boxShadow =
                                        '0 8px 20px rgba(0,0,0,0.12)'
                                      e.currentTarget.style.transform = 'translateY(-4px)'
                                    }}
                                    onMouseLeave={(e) => {
                                      e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
                                      e.currentTarget.style.transform = 'translateY(0)'
                                    }}
                                  >
                                    {/* Main Content: Text (Left) and Image (Right) */}
                                    <div
                                      className="d-flex justify-content-between align-items-center"
                                      style={{ gap: '16px', minHeight: '140px' }}
                                    >
                                      {/* Left Side: Name and Details */}
                                      <div style={{ flex: 1 }}>
                                        {/* Top Section with Name */}
                                        <div className="mb-2">
                                          <h6
                                            style={{
                                              fontSize: '1.1rem',
                                              fontWeight: '700',
                                              color: '#0f172a',
                                              marginBottom: '4px',
                                              lineHeight: '1.3',
                                            }}
                                          >
                                            {vendor.vendorFirmName ||
                                              vendor.firmName ||
                                              vendor.name ||
                                              'Healthcare Provider'}
                                          </h6>
                                          <span
                                            style={{
                                              display: 'inline-block',
                                              padding: '2px 8px',
                                              borderRadius: '6px',
                                              fontSize: '0.7rem',
                                              fontWeight: '600',
                                              backgroundColor: `${config.color}15`,
                                              color: config.color,
                                              textTransform: 'uppercase',
                                              letterSpacing: '0.5px',
                                            }}
                                          >
                                            {vendor.vendorType || service.name}
                                          </span>
                                        </div>

                                        {/* Details Section */}
                                        <div
                                          style={{
                                            fontSize: '0.85rem',
                                            color: '#475569',
                                            borderTop: '1px solid #f1f5f9',
                                            paddingTop: '10px',
                                          }}
                                        >
                                          {/* Contact */}
                                          {(vendor.mobileNumber || vendor.phone) && (
                                            <p
                                              style={{
                                                margin: '4px 0',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                              }}
                                            >
                                              <span style={{ fontSize: '1rem' }}>📞</span>
                                              <span>{vendor.mobileNumber || vendor.phone}</span>
                                            </p>
                                          )}

                                          {/* Email */}
                                          {vendor.email && (
                                            <p
                                              style={{
                                                margin: '4px 0',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                              }}
                                            >
                                              <span style={{ fontSize: '1rem' }}>📧</span>
                                              <span style={{ wordBreak: 'break-word' }}>
                                                {vendor.email}
                                              </span>
                                            </p>
                                          )}

                                          {/* Location */}
                                          {(vendor.city || vendor.state) && (
                                            <p
                                              style={{
                                                margin: '4px 0',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                              }}
                                            >
                                              <span style={{ fontSize: '1rem' }}>📍</span>
                                              <span>
                                                {vendor.city}
                                                {vendor.city && vendor.state ? ', ' : ''}
                                                {vendor.state}
                                              </span>
                                            </p>
                                          )}

                                          {/* Address */}
                                          {vendor.addressLine1 && (
                                            <p
                                              style={{
                                                margin: '4px 0',
                                                display: 'flex',
                                                alignItems: 'flex-start',
                                                gap: '8px',
                                              }}
                                            >
                                              <span style={{ fontSize: '1rem', marginTop: '2px' }}>
                                                🏠
                                              </span>
                                              <span style={{ wordBreak: 'break-word' }}>
                                                {vendor.addressLine1}
                                              </span>
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      {/* Right Side: Circular Profile Image Frame */}
                                      <div
                                        style={{
                                          width: '120px',
                                          height: '120px',
                                          borderRadius: '50%',
                                          overflow: 'hidden',
                                          border: `3px solid ${config.color}20`,
                                          flexShrink: 0,
                                          backgroundColor: '#f1f5f9',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                                        }}
                                      >
                                        {(() => {
                                          const imgSrc =
                                            vendor.profilePicture ||
                                            vendor.vendorImage ||
                                            vendor.image ||
                                            vendor.profile_picture
                                          return imgSrc ? (
                                            <img
                                              src={
                                                imgSrc.startsWith('http')
                                                  ? imgSrc
                                                  : `${API_BASE.replace(/\/$/, '')}${imgSrc.startsWith('/') ? '' : '/'}${imgSrc}`
                                              }
                                              alt={vendor.vendorFirmName}
                                              style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'cover',
                                              }}
                                              onError={(e) => {
                                                e.target.onerror = null
                                                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(vendor.vendorFirmName || 'V')}&background=${config.color.replace('#', '')}&color=fff&size=120`
                                              }}
                                            />
                                          ) : (
                                            <div
                                              style={{
                                                fontSize: '2.5rem',
                                                color: config.color,
                                                fontWeight: '700',
                                              }}
                                            >
                                              {vendor.vendorFirmName?.charAt(0) ||
                                                vendor.name?.charAt(0) ||
                                                'V'}
                                            </div>
                                          )
                                        })()}
                                      </div>
                                    </div>

                                    {/* Book Appointment Button */}
                                    <div style={{ marginTop: '16px' }}>
                                      <button
                                        onClick={() => openBookingModal(vendor)}
                                        style={{
                                          width: '100%',
                                          padding: '10px 16px',
                                          backgroundColor: config.color,
                                          color: 'white',
                                          border: 'none',
                                          borderRadius: '6px',
                                          fontSize: '0.9rem',
                                          fontWeight: '600',
                                          cursor: 'pointer',
                                          transition: 'all 0.3s ease',
                                          boxShadow: `0 2px 8px ${config.color}40`,
                                        }}
                                        onMouseEnter={(e) => {
                                          e.target.style.backgroundColor = config.color
                                          e.target.style.opacity = '0.9'
                                          e.target.style.transform = 'scale(1.02)'
                                        }}
                                        onMouseLeave={(e) => {
                                          e.target.style.backgroundColor = config.color
                                          e.target.style.opacity = '1'
                                          e.target.style.transform = 'scale(1)'
                                        }}
                                      >
                                        📅 Book Appointment
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )
                      })
                    })()}
                  </div>
                ) : (
                    <div className="alert alert-info">
                      <p className="mb-0">📭 No healthcare providers available at the moment.</p>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* TAB CONTENT - PAYMENT RECEIPT */}
            {activeTab === 'receipt' && (
              <div className="card p-4 mt-3" style={{ borderRadius: '8px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '16px',
                    flexWrap: 'wrap',
                    marginBottom: '24px',
                  }}
                >
                  <div>
                    <h4 className="mb-1" style={{ color: '#2c3e50', fontWeight: '700' }}>
                      Payment Receipt
                    </h4>
                    {/* <p className="mb-0 text-muted">
                      Download your Razorpay payment receipt for AarogyaDoot registration.
                    </p> */}
                  </div>
                  <button
                    type="button"
                    className="btn btn-success"
                    onClick={handleDownloadPaymentReceipt}
                    disabled={!hasPaymentReceipt}
                  >
                    Download Receipt
                  </button>
                </div>

                {hasPaymentReceipt ? (
                  <div className="row g-3">
                    <div className="col-12 col-md-6">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small mb-1">Payment ID</div>
                        <strong>{userDetails.razorpay_payment_id}</strong>
                      </div>
                    </div>
                    <div className="col-12 col-md-6">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small mb-1">Order ID</div>
                        <strong>{userDetails.razorpay_order_id || 'Not Available'}</strong>
                      </div>
                    </div>
                    {/* <div className="col-12 col-md-4">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small mb-1">Amount Paid</div>
                        <strong>INR {(paymentAmount / 100).toFixed(2)}</strong>
                      </div>
                    </div> */}
                    <div className="col-12 col-md-4">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small mb-1">Payment Date</div>
                        <strong>{formatPaymentDate(paymentDate)}</strong>
                      </div>
                    </div>
                    <div className="col-12 col-md-4">
                      <div className="border rounded p-3 h-100">
                        <div className="text-muted small mb-1">Status</div>
                        <span className="badge bg-success">Paid</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="alert alert-warning mb-0" role="alert">
                    Payment receipt is not available yet. It will appear here after successful
                    Razorpay payment.
                  </div>
                )}
              </div>
            )}

            {/* TAB CONTENT - USER CARD */}
            {activeTab === 'card' && (
              <div style={{ width: '100%', marginTop: '20px' }}>
                <UserCard user={userDetails} userInfo={{ id: userAutoId }} />
              </div>
            )}
            {activeTab === 'family' && (
              <div className="card p-4 mt-3">
                <h4 className="mb-4">👨‍👩‍👧‍👦 Family Members</h4>

                {/* Add Member Form */}
                <div key={patientFacilitiesFormKey} className="row g-3 mb-4">
                  <div className="col-md-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Full Name / पूर्ण नाव"
                      value={newMember.name}
                      onChange={(e) => setNewMember({ ...newMember, name: e.target.value })}
                    />
                  </div>

                  <div className="col-md-3">
                    <select
                      className="form-control"
                      value={newMember.relation}
                      onChange={(e) => setNewMember({ ...newMember, relation: e.target.value })}
                    >
                      <option value="">Relation / संबंध</option>
                      {familyRelationOptions.map((rel) => (
                        <option key={rel} value={rel}>
                          {rel}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-2">
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Age / वय"
                      value={newMember.age}
                      onChange={(e) => setNewMember({ ...newMember, age: e.target.value })}
                    />
                  </div>

                  {/* Profile Picture Upload */}
                  <div className="col-md-2">
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files[0]
                            if (file) {
                              setNewMember({ ...newMember, profilePic: file })
                            }
                          }}
                        />
                  </div>

                  <div className="col-md-2">
                    <button
                      className="btn btn-primary w-100"
                      onClick={addFamilyMember}
                      disabled={familyMembers.length >= 5}
                    >
                      ➕ Add
                    </button>
                  </div>
                </div>

                {/* Family Members List */}
                {familyMembers.length === 0 ? (
                  <p className="text-muted">No family members added yet.</p>
                ) : (
                  <div className="row g-3">
                    {familyMembers.map((member, index) => (
                      <div key={index} className="col-md-4">
                        {/* Hidden Card for Download */}
                        <div
                          ref={(el) => {
                            if (el) {
                              familyCardRefs.current[`card-${index}`] = el
                            }
                          }}
                          style={{
                            position: 'absolute',
                            left: '-9999px',
                            top: '-9999px',
                            width: '450px',
                            aspectRatio: '1.8 / 1',
                            borderRadius: '12px',
                            background: '#ffffff',
                            boxShadow: '0 20px 60px rgba(102, 126, 234, 0.25)',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1.5fr',
                            overflow: 'hidden',
                            fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
                            pageBreakAfter: 'avoid',
                          }}
                        >
                          {/* Left Side - Accent Bar */}
                          <div
                            style={{
                              background: 'linear-gradient(180deg, #667eea 0%, #764ba2 100%)',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '20px',
                              position: 'relative',
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                width: '70px',
                                height: '70px',
                                borderRadius: '50%',
                                background: 'rgba(255, 255, 255, 0.3)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '2rem',
                                fontWeight: '800',
                                color: 'white',
                                border: '3px solid rgba(255, 255, 255, 0.5)',
                                marginBottom: '12px',
                                boxShadow: '0 8px 16px rgba(0, 0, 0, 0.2)',
                              }}
                            >
                              {member.name.charAt(0).toUpperCase()}
                            </div>
                            <div
                              style={{
                                background: 'rgba(255, 255, 255, 0.95)',
                                color: '#667eea',
                                padding: '4px 12px',
                                borderRadius: '20px',
                                fontSize: '0.7rem',
                                fontWeight: '700',
                                textAlign: 'center',
                              }}
                            >
                              Family Member
                            </div>
                          </div>

                          {/* Right Side - Content */}
                          <div
                            style={{
                              padding: '20px 24px',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                              gap: '8px',
                              color: '#2c3e50',
                            }}
                          >
                            <div style={{ marginBottom: '8px' }}>
                              <img
                                src={aarogyadootLogo}
                                alt="logo"
                                style={{ height: '20px', marginBottom: '4px' }}
                              />
                              <p
                                style={{
                                  fontSize: '0.7rem',
                                  color: '#667eea',
                                  fontWeight: '700',
                                  margin: '0',
                                  textTransform: 'uppercase',
                                  letterSpacing: '1px',
                                }}
                              >
                                Aarogya Doot
                              </p>
                            </div>
                            <p
                              style={{
                                fontSize: '0.95rem',
                                fontWeight: '700',
                                margin: '0',
                                color: '#2c3e50',
                              }}
                            >
                              {member.name}
                            </p>
                            <p style={{ fontSize: '0.85rem', margin: '0', color: '#64748b' }}>
                              Relation: {getRelationLabel(member.relation)}
                            </p>
                            <p style={{ fontSize: '0.85rem', margin: '0', color: '#64748b' }}>
                              Age: {member.age} years
                            </p>
                            <p style={{ fontSize: '0.85rem', margin: '0', color: '#64748b' }}>
                              User ID: {userAutoId}
                            </p>
                            <div
                              style={{
                                borderTop: '1px solid #e5e7eb',
                                marginTop: '8px',
                                paddingTop: '8px',
                                fontSize: '0.75rem',
                                color: '#95a5a6',
                              }}
                            >
                              <p style={{ margin: '0' }}>
                                {new Date().toLocaleDateString('en-IN')}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Display Card */}
                        <div
                          className="card p-3 h-100"
                          style={{
                            borderLeft: '4px solid #667eea',
                            transition: 'all 0.3s ease',
                            borderRadius: '12px',
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.boxShadow =
                              '0 4px 12px rgba(102, 126, 234, 0.2)')
                          }
                          onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
                        >
                          <div className="d-flex align-items-center mb-3">
                            <img
                              src={getFamilyProfilePicSrc(member.profilePic)}
                              alt="profile"
                              style={{
                                width: '60px',
                                height: '60px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                marginRight: '12px',
                              }}
                            />
                            <div>
                              <h6 className="mb-0" style={{ color: '#667eea', fontWeight: '700' }}>
                                {member.name}
                              </h6>
                              {/* Same User ID as main user */}
                              <small className="text-muted">User ID: {userAutoId}</small>
                            </div>
                          </div>

                          <div
                            style={{
                              fontSize: '0.9rem',
                              color: '#64748b',
                              marginBottom: '12px',
                            }}
                          >
                            <p style={{ margin: '6px 0' }}>
                              <strong>👤 Relation:</strong> {getRelationLabel(member.relation)}
                            </p>
                            <p style={{ margin: '6px 0' }}>
                              <strong>🎂 Age:</strong> {member.age} years
                            </p>
                          </div>

                          {/* Action Buttons */}
                          <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                            <button
                              className="btn btn-sm btn-outline-primary"
                              onClick={() => downloadFamilyCardAsImage(index, member)}
                              disabled={downloadingIndex === index}
                              style={{ flex: 1, fontSize: '0.85rem' }}
                            >
                              {downloadingIndex === index ? '⏳' : '🖼️'} Image
                            </button>
                            <button
                              className="btn btn-sm btn-outline-info"
                              onClick={() => downloadFamilyCardAsPDF(index, member)}
                              disabled={downloadingIndex === index}
                              style={{ flex: 1, fontSize: '0.85rem' }}
                            >
                              {downloadingIndex === index ? '⏳' : '📄'} PDF
                            </button>
                          </div>

                          <button
                            className="btn btn-sm btn-danger w-100"
                            onClick={() => removeFamilyMember(index)}
                          >
                            ❌ Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-muted">{familyMembers.length}/5 members added</p>
              </div>
            )}

            {/* TAB CONTENT - MEDICAL DOCUMENTS */}
            {/* {activeTab === 'documents' && (
              <div className="card p-4 mt-3">
                <h4 className="mb-4">📄 Medical Documents</h4> */}

            {/* Upload Document Form */}
            {/* <div className="row g-3 mb-4">
                  <div className="col-md-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Document Name"
                      value={newDocument.name}
                      onChange={(e) => setNewDocument({ ...newDocument, name: e.target.value })}
                    />
                  </div>

                  <div className="col-md-4">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Description (Optional)"
                      value={newDocument.description}
                      onChange={(e) => setNewDocument({ ...newDocument, description: e.target.value })}
                    />
                  </div>

                  <div className="col-md-3">
                    <input
                      type="file"
                      className="form-control"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      onChange={(e) => setNewDocument({ ...newDocument, file: e.target.files[0] })}
                    />
                  </div>

                  <div className="col-md-2">
                    <button
                      className="btn btn-primary w-100"
                      onClick={addMedicalDocument}
                      disabled={medicalDocuments.length >= 10}
                    >
                      📤 Upload
                    </button>
                  </div>
                </div> */}
            {activeTab === 'documents' && (
              <div className="card p-4 mt-3">
                <h4 className="mb-4">📄 Medical Documents</h4>

                {/* Upload Form */}
                <div className="row g-3 mb-4">
                  <div className="col-md-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Patient / रुग्णाचे नाव"
                      value={newDocument.patientName}
                      onChange={(e) =>
                        setNewDocument({ ...newDocument, patientName: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Relationship / नातेसंबंध (स्वतः, वडील, आई)"
                      value={newDocument.relationship}
                      onChange={(e) =>
                        setNewDocument({ ...newDocument, relationship: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Disease Name / रोग"
                      value={newDocument.diseaseName}
                      onChange={(e) =>
                        setNewDocument({ ...newDocument, diseaseName: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-3">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Hospital Name / हॉस्पिटलचे नाव"
                      value={newDocument.hospitalName}
                      onChange={(e) =>
                        setNewDocument({ ...newDocument, hospitalName: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Medical Report / वैद्यकीय अहवाल</label>
                    <input
                      type="file"
                      className="form-control"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        setNewDocument({ ...newDocument, medicalReport: e.target.files[0] })
                      }
                    />
                  </div>

                  <div className="col-md-4">
                    <label className="form-label">Hospital Bill / रुग्णालयाचे बिल</label>
                    <input
                      type="file"
                      className="form-control"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        setNewDocument({ ...newDocument, hospitalBill: e.target.files[0] })
                      }
                    />
                  </div>

                  <div className="col-md-4 d-flex align-items-end">
                    <button
                      className="btn btn-primary w-100"
                      onClick={addMedicalDocument}
                      disabled={medicalDocuments.length >= 10}
                    >
                      📤 Upload Documents
                    </button>
                  </div>
                </div>

                {/* Documents List */}
                {medicalDocuments.length === 0 ? (
                  <p className="text-muted">No medical documents uploaded yet.</p>
                ) : (
                  <div className="row g-3">
                    {medicalDocuments.map((doc) => (
                      <div key={doc.id} className="col-md-6 col-lg-4">
                        <div
                          className="card p-3 h-100"
                          style={{
                            borderLeft: '4px solid #667eea',
                            transition: 'all 0.3s ease',
                            cursor: 'pointer',
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.boxShadow =
                              '0 4px 12px rgba(102, 126, 234, 0.2)')
                          }
                          onMouseLeave={(e) => (e.currentTarget.style.boxShadow = 'none')}
                        >
                          <h6 className="mb-2" style={{ color: '#667eea', fontWeight: '700' }}>
                            👤 {doc.patientName}
                          </h6>

                          <div
                            style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '12px' }}
                          >
                            <p style={{ margin: '6px 0' }}>
                              <strong>👥 Relationship:</strong> {doc.relationship}
                            </p>
                            <p style={{ margin: '6px 0' }}>
                              <strong>🏥 Disease:</strong> {doc.diseaseName}
                            </p>
                            <p style={{ margin: '6px 0' }}>
                              <strong>🏢 Hospital:</strong> {doc.hospitalName}
                            </p>
                          </div>

                          <p style={{ fontSize: '0.8rem', color: '#bdc3c7', marginBottom: '12px' }}>
                            📅 {doc.uploadDate}
                          </p>

                          {/* File Downloads */}
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '8px',
                              marginBottom: '12px',
                            }}
                          >
                            {doc.files && doc.files.medicalReport && (
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => {
                                  const link = document.createElement('a')
                                  link.href = doc.files.medicalReport.fileData
                                  link.download = doc.files.medicalReport.fileName
                                  link.click()
                                }}
                                style={{ width: '100%' }}
                              >
                                ⬇️ Medical Report
                              </button>
                            )}
                            {doc.files && doc.files.hospitalBill && (
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => {
                                  const link = document.createElement('a')
                                  link.href = doc.files.hospitalBill.fileData
                                  link.download = doc.files.hospitalBill.fileName
                                  link.click()
                                }}
                                style={{ width: '100%' }}
                              >
                                ⬇️ Hospital Bill
                              </button>
                            )}
                          </div>

                          <button
                            className="btn btn-sm btn-danger w-100"
                            onClick={() => removeMedicalDocument(doc.id)}
                          >
                            ❌ Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <p className="mt-3 text-muted">{medicalDocuments.length}/10 documents uploaded</p>
              </div>
            )}

            {/* TAB CONTENT - PATIENT FACILITIES */}
            {activeTab === 'facilities' && (
              <div className="card p-4 mt-3">
                <h4 className="mb-4">🏥 Patient Facilities Information</h4>

                <div className="row g-3 mb-4">
                  {/* Patient Name */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      👤 Patient Name
                    </label>
                    <input
                      type="text"
                      name="patientName"
                      className="form-control"
                      placeholder="Enter patient name"
                      value={patientFacilities.patientName}
                      onChange={handlePatientFacilitiesInputChange}
                      style={{
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.95rem',
                      }}
                    />
                  </div>

                  {/* Relation */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      👥 Relation
                    </label>
                    <select
                      className="form-control"
                      name="relation"
                      value={patientFacilities.relation}
                      onChange={handlePatientFacilitiesInputChange}
                      style={{
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.95rem',
                      }}
                    >
                      {relationOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Patient Image */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      👤 Patient Image/Photo
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        setPatientFacilities({
                          ...patientFacilities,
                          patientImage: e.target.files[0],
                        })
                      }
                      style={{
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.95rem',
                      }}
                    />
                    {patientFacilities.patientImage && (
                      <small className="text-success d-block mt-2">
                        ✓ Selected: {getFileDisplayName(patientFacilities.patientImage)}
                      </small>
                    )}
                  </div>

                  {/* Hospital Name */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      🏥 Hospital Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter hospital name"
                      value={patientFacilities.hospitalName}
                      onChange={(e) =>
                        setPatientFacilities({ ...patientFacilities, hospitalName: e.target.value })
                      }
                      style={{
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.95rem',
                      }}
                    />
                  </div>

                  {/* Hospital Phone */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      📞 Hospital Phone Number
                    </label>
                    <div style={{ display: 'flex', alignItems: 'stretch' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '10px 12px',
                          background: '#f3f4f6',
                          border: '1px solid #d1d5db',
                          borderRight: 'none',
                          borderRadius: '6px 0 0 6px',
                          fontSize: '0.95rem',
                          fontWeight: 600,
                          color: '#374151',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        +91
                      </span>
                      <input
                        type="tel"
                        className="form-control"
                        placeholder="Enter 10-digit number"
                        inputMode="numeric"
                        maxLength={10}
                        value={patientFacilities.hospitalPhone}
                        onChange={(e) =>
                          setPatientFacilities({
                            ...patientFacilities,
                            hospitalPhone: normalizeHospitalPhone(e.target.value),
                          })
                        }
                        style={{
                          padding: '10px 12px',
                          border: '1px solid #d1d5db',
                          borderLeft: 'none',
                          borderRadius: '0 6px 6px 0',
                          fontSize: '0.95rem',
                          minWidth: 0,
                        }}
                      />
                    </div>
                    <div style={{ marginTop: '6px', fontSize: '0.85rem', color: '#64748b' }}>
                      Enter only the 10-digit mobile number.
                    </div>
                  </div>

                  {/* Hospital Bill Photo */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      📸 Photo/Image of Hospital Bill
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        setPatientFacilities({
                          ...patientFacilities,
                          hospitalBillPhoto: e.target.files[0],
                        })
                      }
                      style={{
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.95rem',
                      }}
                    />
                    {patientFacilities.hospitalBillPhoto && (
                      <small className="text-success d-block mt-2">
                        ✓ Selected: {getFileDisplayName(patientFacilities.hospitalBillPhoto)}
                      </small>
                    )}
                  </div>

                  {/* Bill Amount */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      💰 Bill Amount
                    </label>
                    <input
                      type="number"
                      className="form-control"
                      placeholder="Enter bill amount"
                      value={patientFacilities.billAmount}
                      onChange={(e) =>
                        setPatientFacilities({
                          ...patientFacilities,
                          billAmount: e.target.value,
                        })
                      }
                      style={{
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.95rem',
                      }}
                    />
                  </div>

                  {/* UPI Scanner Photo */}
                  <div className="col-md-6">
                    <label className="form-label" style={{ fontWeight: '600', color: '#2c3e50' }}>
                      💳 UPI Scanner / QR Code
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      accept="image/*,.pdf"
                      onChange={(e) =>
                        setPatientFacilities({
                          ...patientFacilities,
                          upiScannerPhoto: e.target.files[0],
                        })
                      }
                      style={{
                        padding: '10px 12px',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        fontSize: '0.95rem',
                      }}
                    />
                    {patientFacilities.upiScannerPhoto && (
                      <small className="text-success d-block mt-2">
                        ✓ Selected: {getFileDisplayName(patientFacilities.upiScannerPhoto)}
                      </small>
                    )}
                  </div>

                  {/* Save Button */}
                  <div className="col-md-6 d-flex align-items-end">
                    <button
                      className="btn btn-primary w-100"
                      onClick={handleSavePatientFacilities}
                      disabled={isSavingFacilities}
                      style={{
                        padding: '10px 20px',
                        background: 'linear-gradient(135deg, #0db4b9 0%, #058f93 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        transition: 'all 0.3s',
                      }}
                    >
                      {isSavingFacilities
                        ? '⏳ Saving...'
                        : editingFacilitiesUserId
                          ? '💾 Update Information'
                          : '💾 Save Information'}
                    </button>
                  </div>

                  <div className="col-md-6 d-flex align-items-end">
                    <button
                      type="button"
                      className="btn btn-outline-secondary w-100"
                      onClick={() => {
                        setPatientFacilities({
                          patientName: '',
                          billAmount: '',
                          relation: 'Self',
                          patientImage: null,
                          hospitalName: '',
                          hospitalPhone: '',
                          hospitalBillPhoto: null,
                          upiScannerPhoto: null,
                        })
                        setEditingFacilitiesUserId(null)
                        setPatientFacilitiesFormKey((prev) => prev + 1)
                      }}
                    >
                      🗑️ Clear Form
                    </button>
                  </div>
                </div>

                {editingFacilitiesUserId && (
              <div className="alert alert-warning mt-4" role="alert">
                    ✏️ Editing uploaded facilities for User ID {editingFacilitiesUserId}
                  </div>
                )}

                <div className="card mt-4" style={{ borderLeft: '4px solid #0db4b9' }}>
                  <div className="card-body">
                    <h5 style={{ color: '#0db4b9', fontWeight: '700', marginBottom: '20px' }}>
                      📋 Uploaded Patient Facilities List
                    </h5>

                    {isLoadingFacilities ? (
                      <div className="text-center py-4">⏳ Loading facilities...</div>
                    ) : patientFacilitiesRecords.length > 0 ? (
                      <div className="table-responsive">
                        <table className="table align-middle table-hover mb-0">
                          <thead className="table-light">
                            <tr>
                              <th>User ID</th>
                              <th>Relation</th>
                              <th>Patient Image</th>
                              <th>Hospital</th>
                              <th>Phone</th>
                              <th>Bill</th>
                              <th>Admin Paid</th>
                              <th>Files</th>
                              <th className="text-center">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {patientFacilitiesRecords.map((record) => (
                              <tr key={record.user_id}>
                                <td>
                                  <strong>{record.aarogyadootUserId || record.user_id}</strong>
                                </td>
                                <td>{record.relation || 'Self'}</td>
                                <td>
                                  {record.patientImage ? (
                                    <img
                                      src={normalizeUploadedFileUrl(record.patientImage)}
                                      alt="Patient"
                                      style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '4px',
                                        objectFit: 'cover',
                                        cursor: 'pointer',
                                      }}
                                      onClick={() => openUploadedFile(record.patientImage)}
                                    />
                                  ) : (
                                    'N/A'
                                  )}
                                </td>
                                <td>{record.hospitalName || 'N/A'}</td>
                                <td>{record.hospitalPhone || 'N/A'}</td>
                                <td>{record.billAmount ? `₹${record.billAmount}` : 'N/A'}</td>
                                <td>
                                  {record.adminPaymentAmount
                                    ? `₹${record.adminPaymentAmount}`
                                    : 'N/A'}
                                </td>
                                <td>
                                  <div className="d-flex flex-column gap-2">
                                    {record.patientImage && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-info"
                                        onClick={() => openUploadedFile(record.patientImage)}
                                      >
                                        👤 Patient Image
                                      </button>
                                    )}
                                    {record.hospitalBillPhoto && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-info"
                                        onClick={() => openUploadedFile(record.hospitalBillPhoto)}
                                      >
                                        🧾 Hospital Bill
                                      </button>
                                    )}
                                    {record.upiScannerPhoto && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-info"
                                        onClick={() => openUploadedFile(record.upiScannerPhoto)}
                                      >
                                        💳 UPI Scanner
                                      </button>
                                    )}
                                    {record.adminPaymentScreenshot && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-info"
                                        onClick={() => openUploadedFile(record.adminPaymentScreenshot)}
                                      >
                                        📷 Payment Received
                                      </button>
                                    )}
                                    {!record.patientImage &&
                                      !record.hospitalBillPhoto &&
                                      !record.upiScannerPhoto &&
                                      !record.adminPaymentScreenshot && <span>N/A</span>}
                                  </div>
                                </td>
                                <td className="text-center">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-warning"
                                    onClick={() => handleEditFacilityRecord(record)}
                                    disabled={String(record.user_id) !== String(userId)}
                                  >
                                    ✏️ Edit
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="alert alert-info mb-0" role="alert">
                        ℹ️ No uploaded patient facilities found for this user yet.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* BOOKING APPOINTMENT MODAL */}
            {showBookingModal && selectedVendor && (
              <div
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1000,
                  padding: '20px',
                }}
              >
                <div
                  style={{
                    backgroundColor: 'white',
                    borderRadius: '12px',
                    padding: '30px',
                    maxWidth: '500px',
                    width: '100%',
                    boxShadow: '0 10px 40px rgba(0, 0, 0, 0.2)',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                  }}
                >
                  {/* Modal Header */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '20px',
                    }}
                  >
                    <h3
                      style={{ margin: 0, color: '#2c3e50', fontSize: '1.5rem', fontWeight: '700' }}
                    >
                      📅 Book Appointment
                    </h3>
                    <button
                      onClick={closeBookingModal}
                      style={{
                        background: 'none',
                        border: 'none',
                        fontSize: '1.5rem',
                        cursor: 'pointer',
                        color: '#95a5a6',
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  {/* Vendor Info */}
                  <div
                    style={{
                      padding: '15px',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px',
                      marginBottom: '20px',
                      borderLeft: '4px solid #667eea',
                    }}
                  >
                    <p
                      style={{
                        margin: '0 0 8px 0',
                        fontSize: '0.9rem',
                        color: '#95a5a6',
                        fontWeight: '500',
                      }}
                    >
                      📍 Selected Provider:
                    </p>
                    <p
                      style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: '#2c3e50' }}
                    >
                      {selectedVendor.vendorFirmName ||
                        selectedVendor.firmName ||
                        selectedVendor.name}
                    </p>
                  </div>

                  {/* Error Message */}
                  {bookingError && (
                    <div
                      style={{
                        padding: '12px 16px',
                        backgroundColor: '#f8d7da',
                        color: '#721c24',
                        borderRadius: '6px',
                        marginBottom: '16px',
                        fontSize: '0.9rem',
                        borderLeft: '4px solid #f5576c',
                      }}
                    >
                      {bookingError}
                    </div>
                  )}

                  {/* Success Message */}
                  {bookingSuccess && (
                    <div
                      style={{
                        padding: '12px 16px',
                        backgroundColor: '#d4edda',
                        color: '#155724',
                        borderRadius: '6px',
                        marginBottom: '16px',
                        fontSize: '0.9rem',
                        borderLeft: '4px solid #38ef7d',
                      }}
                    >
                      {bookingSuccess}
                    </div>
                  )}

                  {/* Form */}
                  <form onSubmit={handleBookAppointment}>
                    {/* Patient Name */}
                    <div style={{ marginBottom: '16px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          color: '#2c3e50',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        👤 Patient Name <span style={{ color: '#f5576c' }}>*</span>
                      </label>
                      <input
                        type="text"
                        name="patientName"
                        placeholder="Enter patient full name"
                        value={bookingData.relation === 'Self' ? fullName : bookingData.patientName}
                        onChange={handleBookingInputChange}
                        readOnly={bookingData.relation === 'Self'}
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '6px',
                          border: '1px solid #e0e0e0',
                          fontSize: '1rem',
                          fontFamily: 'inherit',
                          boxSizing: 'border-box',
                          transition: 'all 0.3s ease',
                          backgroundColor: bookingData.relation === 'Self' ? '#f8fafc' : '#fff',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#667eea')}
                        onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
                      />
                    </div>

                    {/* Relation */}
                    <div style={{ marginBottom: '16px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          color: '#2c3e50',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        👥 Relation <span style={{ color: '#f5576c' }}>*</span>
                      </label>
                      <select
                        name="relation"
                        value={bookingData.relation}
                        onChange={handleBookingInputChange}
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '6px',
                          border: '1px solid #e0e0e0',
                          fontSize: '1rem',
                          fontFamily: 'inherit',
                          boxSizing: 'border-box',
                          transition: 'all 0.3s ease',
                          backgroundColor: '#fff',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#667eea')}
                        onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
                      >
                        {relationOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Appointment Date */}
                    <div style={{ marginBottom: '16px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          color: '#2c3e50',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        📅 Appointment Date <span style={{ color: '#f5576c' }}>*</span>
                      </label>
                      <input
                        type="date"
                        name="appointmentDate"
                        value={bookingData.appointmentDate}
                        onChange={handleBookingInputChange}
                        min={new Date().toISOString().split('T')[0]}
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '6px',
                          border: '1px solid #e0e0e0',
                          fontSize: '1rem',
                          fontFamily: 'inherit',
                          boxSizing: 'border-box',
                          transition: 'all 0.3s ease',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#667eea')}
                        onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
                      />
                    </div>

                    {/* Appointment Time */}
                    <div style={{ marginBottom: '16px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          color: '#2c3e50',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        🕐 Appointment Time <span style={{ color: '#f5576c' }}>*</span>
                      </label>
                      <input
                        type="time"
                        name="appointmentTime"
                        value={bookingData.appointmentTime}
                        onChange={handleBookingInputChange}
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '6px',
                          border: '1px solid #e0e0e0',
                          fontSize: '1rem',
                          fontFamily: 'inherit',
                          boxSizing: 'border-box',
                          transition: 'all 0.3s ease',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#667eea')}
                        onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
                      />
                    </div>

                    {/* Symptoms/Reason */}
                    <div style={{ marginBottom: '16px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          color: '#2c3e50',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        🏥 Reason for Visit
                      </label>
                      <input
                        type="text"
                        name="symptoms"
                        placeholder="e.g., General Checkup, Fever, Back Pain..."
                        value={bookingData.symptoms}
                        onChange={handleBookingInputChange}
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '6px',
                          border: '1px solid #e0e0e0',
                          fontSize: '1rem',
                          fontFamily: 'inherit',
                          boxSizing: 'border-box',
                          transition: 'all 0.3s ease',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#667eea')}
                        onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
                      />
                    </div>

                    {/* Additional Notes */}
                    <div style={{ marginBottom: '20px' }}>
                      <label
                        style={{
                          display: 'block',
                          fontSize: '0.9rem',
                          fontWeight: '600',
                          color: '#2c3e50',
                          marginBottom: '8px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px',
                        }}
                      >
                        📝 Additional Notes
                      </label>
                      <textarea
                        name="notes"
                        placeholder="Any additional information for the provider..."
                        value={bookingData.notes}
                        onChange={handleBookingInputChange}
                        rows="4"
                        style={{
                          width: '100%',
                          padding: '12px',
                          borderRadius: '6px',
                          border: '1px solid #e0e0e0',
                          fontSize: '1rem',
                          fontFamily: 'inherit',
                          boxSizing: 'border-box',
                          resize: 'vertical',
                          transition: 'all 0.3s ease',
                        }}
                        onFocus={(e) => (e.target.style.borderColor = '#667eea')}
                        onBlur={(e) => (e.target.style.borderColor = '#e0e0e0')}
                      />
                    </div>

                    {/* Buttons */}
                    <div style={{ display: 'flex', gap: '12px' }}>
                      <button
                        type="button"
                        onClick={closeBookingModal}
                        style={{
                          flex: 1,
                          padding: '12px 16px',
                          backgroundColor: '#f0f0f0',
                          color: '#2c3e50',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '1rem',
                          fontWeight: '600',
                          cursor: 'pointer',
                          transition: 'all 0.3s ease',
                        }}
                        onMouseEnter={(e) => (e.target.style.backgroundColor = '#e0e0e0')}
                        onMouseLeave={(e) => (e.target.style.backgroundColor = '#f0f0f0')}
                        disabled={isBooking}
                      >
                        ✕ Cancel
                      </button>
                      <button
                        type="submit"
                        style={{
                          flex: 1,
                          padding: '12px 16px',
                          backgroundColor: '#667eea',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '1rem',
                          fontWeight: '600',
                          cursor: isBooking ? 'not-allowed' : 'pointer',
                          transition: 'all 0.3s ease',
                          opacity: isBooking ? 0.7 : 1,
                        }}
                        onMouseEnter={(e) =>
                          !isBooking && (e.target.style.backgroundColor = '#5568d3')
                        }
                        onMouseLeave={(e) =>
                          !isBooking && (e.target.style.backgroundColor = '#667eea')
                        }
                        disabled={isBooking}
                      >
                        {isBooking ? '⏳ Booking...' : '✓ Confirm Booking'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

export default UserDashboard

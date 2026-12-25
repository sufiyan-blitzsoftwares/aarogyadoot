import React, { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import {
  CButton,
  CFormInput,
  CModal,
  CModalHeader,
  CModalTitle,
  CModalBody,
  CSpinner,
  CAlert,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilPlus, cilSearch, cilPencil, cilTrash, cilZoom } from '@coreui/icons'
import { useNavigate } from 'react-router-dom'
import maharashtraHierarchy from '../../utils/maharashtraHierarchy'

const AdminManageMembers = () => {
  const [members, setMembers] = useState([])
  const [filteredMembers, setFilteredMembers] = useState([])
  const [reportingMembers, setReportingMembers] = useState([])
  const [reportingMembersLoading, setReportingMembersLoading] = useState(false)
  const [searchString, setSearchString] = useState('')
  const [modalVisible, setModalVisible] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const [activeTab, setActiveTab] = useState('all')
  const [selectedDesignation, setSelectedDesignation] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(0)
  const [totalCount, setTotalCount] = useState(0)
  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    mobileNumber: '',
    email: '',
    aarogyadootIdNumber: '',
    addressLine1: '',
    addressLine2: '',
    division: '',
    taluka: '',
        district: '',
    pinCode: '',
    city: '',
    state: '',
    userRole: 'member',
    login_id: '',
    designation: '',
    reports_to_role: '',
    reports_to_member_id: '',
    status: 'inactive',
    password: '',
    confirmPassword: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [alertMsg, setAlertMsg] = useState(null)
  const [receiptModalVisible, setReceiptModalVisible] = useState(false)
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [paymentReceiptFile, setPaymentReceiptFile] = useState(null)
  const [loadingAddress, setLoadingAddress] = useState(false)
  const paymentReceiptInputRef = useRef(null)

  const navigate = useNavigate()
  const apiBaseUrl = (import.meta.env.VITE_API_URL || `${window.location.origin}/API/`).replace(
    /\/?$/,
    '/',
  )

  const designationOptions = {
    am: 'Area Manager',
    dc: 'District Coordinator',
    tc: 'Taluka Coordinator',
    Aarogyadoot: 'Aarogyadoot',
  }

  const loadMembers = async (page = 1, designation = '', tab = activeTab) => {
  try {
    const response = await axios.get(
      `${import.meta.env.VITE_API_URL}get-members.php`,
      {
        params: {
          page,
          searchString,
          table: 'member_master',
          designation: tab === 'designation' ? designation : '',
          limit: tab === 'designation' ? 1000 : 10,
        },
      }
    )

    let data = response.data

    if (typeof data === 'string') {
      data = JSON.parse(data.replace(/^\/\/\s*/, ''))
    }

    const loadedMembers = data.members || []

    setMembers(loadedMembers)
    setFilteredMembers(loadedMembers)
    setCurrentPage(data.current_page || page)
    setTotalPages(data.total_pages || 1)
    setTotalCount(data.total_count || 0)

  } catch (error) {
    console.error('Error fetching members:', error)
  }
}

  useEffect(() => {
    loadMembers(1, 'all', '')
  }, [])

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setCurrentPage(1)
    setSearchString('')
    setSelectedDesignation('')
    setFilteredMembers([])
    if (tab === 'all') {
      loadMembers(1, '', 'all')
    }
  }

  const handleDesignationFilter = (designation) => {
    setSelectedDesignation(designation)
    setCurrentPage(1)
    loadMembers(1, designation, 'designation')
  }

  const handleSearch = () => {
    loadMembers(1, selectedDesignation, activeTab)
  }

  const handlePageChange = (page) => {
    window.scroll(0, 0)
    loadMembers(page, selectedDesignation, activeTab)
  }

  // const handleNextPage = () => {
  //   if (currentPage < totalPages) {
  //     handlePageChange(currentPage + 1)
  //   }
  // }

  // const handlePrevPage = () => {
  //   if (currentPage > 1) {
  //     handlePageChange(currentPage - 1)
  //   }
  // }

  const openModal = (member = null) => {
    if (member) {
      setEditMode(true)
      setSelectedId(member.member_id)
      const paddedId = member.login_id ? `ADOOT${member.login_id.toString().padStart(6, '0')}` : ''
      const memberDivision = member.division || findDivisionByDistrict(member.district)
      setFormData({
        ...member,
        division: memberDivision,
        status: normalizeStatus(member.status),
        password: '',
        confirmPassword: '',
        aarogyadootIdNumber: paddedId,
        reports_to_role: member.reports_to_role || '',
        reports_to_member_id: member.reports_to_member_id || '',
      })
    } else {
      setEditMode(false)
      setSelectedId(null)
      setFormData({
        firstName: '',
        middleName: '',
        lastName: '',
        mobileNumber: '',
        email: '',
        aarogyadootIdNumber: '',
        addressLine1: '',
        addressLine2: '',
        division: '',
        taluka: '',
        district: '',
        pinCode: '',
        city: '',
        state: '',
        userRole: 'member',
        login_id: '',
        designation: '',
        reports_to_role: '',
        reports_to_member_id: '',
        status: 'inactive',
        password: '',
        confirmPassword: '',
      })
    }
    setPaymentReceiptFile(null)
    if (paymentReceiptInputRef.current) {
      paymentReceiptInputRef.current.value = ''
    }
    setModalVisible(true)
  }

  const reportingFlowMap = {
    aarogyadoot: 'tc',
    tc: 'dc',
    dc: 'am',
    am: 'cmd',
  }

  const normalizeDesignation = (value) =>
    String(value || '')
      .trim()
      .toLowerCase()
  const normalizeLocation = (value) =>
    String(value || '')
      .trim()
      .toLowerCase()
  const divisionOptions = Object.keys(maharashtraHierarchy)
  const getDistrictOptions = (division) =>
    division ? Object.keys(maharashtraHierarchy[division] || {}) : []
  const getTalukaOptions = (division, district) =>
    division && district ? maharashtraHierarchy[division]?.[district] || [] : []
  const districtAliases = {
    aurangabad: 'Chhatrapati Sambhajinagar',
    osmanabad: 'Dharashiv',
    ahmadnagar: 'Ahmednagar',
  }
  const resolveDistrictFromHierarchy = (district) => {
    const normalizedDistrict = normalizeLocation(district)
    const aliasedDistrict = districtAliases[normalizedDistrict] || district
    const normalizedAliasedDistrict = normalizeLocation(aliasedDistrict)

    for (const division of divisionOptions) {
      const match = getDistrictOptions(division).find(
        (districtName) => normalizeLocation(districtName) === normalizedAliasedDistrict,
      )
      if (match) return match
    }

    return ''
  }
  const findDivisionByDistrict = (district) => {
    const resolvedDistrict = resolveDistrictFromHierarchy(district)
    return (
      divisionOptions.find((division) => getDistrictOptions(division).includes(resolvedDistrict)) ||
      ''
    )
  }
  const resolveTalukaFromHierarchy = (division, district, ...talukaValues) => {
    const talukaOptionsForDistrict = getTalukaOptions(division, district)
    for (const value of talukaValues) {
      const normalizedValue = normalizeLocation(value)
      if (!normalizedValue) continue
      const match = talukaOptionsForDistrict.find(
        (talukaName) => normalizeLocation(talukaName) === normalizedValue,
      )
      if (match) return match
    }
    return ''
  }
  const resolvePostalHierarchyLocation = (postOffice) => {
    const district = resolveDistrictFromHierarchy(getPostalFieldValue(postOffice?.District))
    const division = findDivisionByDistrict(district)
    const taluka = resolveTalukaFromHierarchy(
      division,
      district,
      getPostalFieldValue(postOffice?.Block),
      getPostalFieldValue(postOffice?.Taluk),
      getPostalFieldValue(postOffice?.Name),
    )

    return { division, district, taluka }
  }
  const isDistrictInManagedHierarchy = (division, district) =>
    Boolean(division && district && getDistrictOptions(division).includes(district))
  const formatLocationLabel = (value) => String(value || '').trim()
  const getPostalFieldValue = (...values) =>
    values
      .map((value) => String(value || '').trim())
      .find((value) => value && value.toLowerCase() !== 'na') || ''
  const hasValidPostalValue = (value) => Boolean(getPostalFieldValue(value))
  const chooseBestPostOfficeForPin = (postOffices) => {
    if (!Array.isArray(postOffices) || postOffices.length === 0) return null

    const scored = postOffices.map((office, index) => {
      const block = getPostalFieldValue(office?.Block)
      const name = getPostalFieldValue(office?.Name)
      const branchType = String(office?.BranchType || '').toLowerCase()
      const deliveryStatus = String(office?.DeliveryStatus || '').toLowerCase()

      const hierarchyLocation = resolvePostalHierarchyLocation(office)

      let score = 0
      if (hierarchyLocation.district) score += 8
      if (hierarchyLocation.taluka) score += 8
      if (hasValidPostalValue(block)) score += 4
      if (name && block && name.toLowerCase() === block.toLowerCase()) score += 5
      if (branchType.includes('sub post office')) score += 3
      if (branchType.includes('head post office')) score += 2
      if (deliveryStatus === 'delivery') score += 1

      return { office, index, score }
    })

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      return a.index - b.index
    })

    return scored[0]?.office || postOffices[0]
  }
  const normalizePinCode = (value) => String(value ?? '').replace(/\s/g, '')
  const memberRowPin = (m) => normalizePinCode(m?.pinCode ?? m?.pincode ?? '')
  const selectedDesignationKey = normalizeDesignation(formData.designation)
  const targetReportsRole = reportingFlowMap[selectedDesignationKey] || ''

  // DB sometimes stores status as `0/1` (numeric) instead of `active/inactive` (string).
  // Normalize so UI always shows correct labels + styling classes.
  const normalizeStatus = (value) => {
    const s = String(value ?? '')
      .trim()
      .toLowerCase()
    if (s === '1' || s === 'active') return 'active'
    if (s === '0' || s === 'inactive') return 'inactive'
    return s || 'inactive'
  }

  const reportingRoleOptions = targetReportsRole
    ? [
        {
          value: targetReportsRole,
          label: designationOptions[targetReportsRole] || targetReportsRole.toUpperCase(),
        },
      ]
    : []

  const memberFormPin = normalizePinCode(formData.pinCode)
  const memberFormTaluka = normalizeLocation(formData.taluka)
  const memberFormDistrict = normalizeLocation(formData.district)
  const memberFormDivision = normalizeLocation(formData.division)
  const districtOptions = getDistrictOptions(formData.division)
  const talukaOptions = getTalukaOptions(formData.division, formData.district)
  const selectedLocationIsManaged = isDistrictInManagedHierarchy(formData.division, formData.district)

  useEffect(() => {
    if (!modalVisible || !targetReportsRole) {
      setReportingMembers([])
      return
    }

    let cancelled = false

    const fetchReportingMembers = async () => {
      try {
        setReportingMembersLoading(true)
        const response = await axios.get(`${import.meta.env.VITE_API_URL}get-members.php`, {
          params: {
            mode: 'getReportingMembers',
            designation: targetReportsRole,
            division: formData.division || '',
            pinCode: targetReportsRole === 'am' ? '' : memberFormPin,
            taluka: targetReportsRole === 'tc' ? memberFormTaluka : '',
            district: targetReportsRole === 'dc' ? memberFormDistrict : '',
          },
        })

        const payload = response.data
        const list = Array.isArray(payload?.members) ? payload.members : []
        const divisionFilteredList =
          targetReportsRole === 'am'
            ? list.filter(
                (member) =>
                  normalizeLocation(member.division || findDivisionByDistrict(member.district)) ===
                  memberFormDivision,
              )
            : list

        if (!cancelled) {
          setReportingMembers(divisionFilteredList)
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching reporting members:', error)
          setReportingMembers([])
        }
      } finally {
        if (!cancelled) {
          setReportingMembersLoading(false)
        }
      }
    }

    fetchReportingMembers()

    return () => {
      cancelled = true
    }
  }, [
    modalVisible,
    targetReportsRole,
    formData.division,
    memberFormPin,
    memberFormTaluka,
    memberFormDistrict,
    memberFormDivision,
  ])

  const reportingMemberOptions = reportingMembers.map((m) => ({
    value: m.member_id,
    label: [
      `${m.firstName || ''} ${m.lastName || ''}`.trim(),
      `(${designationOptions[normalizeDesignation(m.designation)] || String(m.designation || '').toUpperCase()})`,
      formatLocationLabel(m.taluka) ? `- ${formatLocationLabel(m.taluka)}` : '',
    ]
      .filter(Boolean)
      .join(' '),
  }))
  const reportingMemberOptionsForSelect = reportingMemberOptions
  const reportingMemberRoleLabel =
    designationOptions[targetReportsRole] || targetReportsRole.toUpperCase()
  const reportingLocationText =
    targetReportsRole === 'tc'
      ? formData.taluka?.trim()
        ? `Only ${reportingMemberRoleLabel} members in taluka "${formData.taluka.trim()}" are listed.`
        : `Select the taluka above to list ${reportingMemberRoleLabel} members for that taluka.`
      : targetReportsRole === 'dc'
        ? formData.district?.trim()
          ? `Only ${reportingMemberRoleLabel} members in district "${formData.district.trim()}" are listed.`
          : `Select the district above to list ${reportingMemberRoleLabel} members for that district.`
        : targetReportsRole === 'am'
          ? formData.division?.trim()
            ? `Only ${reportingMemberRoleLabel} members in division "${formData.division.trim()}" are listed.`
            : `Select the division above to list ${reportingMemberRoleLabel} members for that division.`
          : memberFormPin
            ? `Only ${reportingMemberRoleLabel} members with the same PIN code (${memberFormPin}) are listed.`
            : `Enter the PIN code above to list ${reportingMemberRoleLabel} members in the same location.`
  useEffect(() => {
    if (!modalVisible || !targetReportsRole) return
    const sid = String(formData.reports_to_member_id || '')
    if (!sid || reportingMemberOptions.length === 0) return
    if (!reportingMemberOptions.some((m) => String(m.value) === sid)) {
      setFormData((prev) => ({ ...prev, reports_to_member_id: '' }))
    }
  }, [
    modalVisible,
    targetReportsRole,
    formData.reports_to_member_id,
    reportingMemberOptions,
  ])

  useEffect(() => {
    const pin = normalizePinCode(formData.pinCode)
    if (!modalVisible || pin.length !== 6) return

    let cancelled = false
    const timer = setTimeout(async () => {
      try {
        if (!cancelled) {
          await lookupAddressByPin(pin)
        }
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching pincode details:', error)
        }
      }
    }, 300)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [modalVisible, formData.pinCode])

  const resolveReportsToLabel = (memberRow) => {
    if (!memberRow?.reports_to_member_id) return '—'
    const apiName = `${memberRow.reports_to_firstName || ''} ${memberRow.reports_to_lastName || ''}`.trim()
    const apiRole =
      designationOptions[normalizeDesignation(memberRow.reports_to_designation)] ||
      designationOptions[memberRow.reports_to_designation] ||
      memberRow.reports_to_designation ||
      ''

    if (apiName) {
      return `${apiName}${apiRole ? ` (${apiRole})` : ''}`
    }

    const sup = members.find((x) => String(x.member_id) === String(memberRow.reports_to_member_id))
    if (!sup) return `#${memberRow.reports_to_member_id}`
    const name = `${sup.firstName || ''} ${sup.lastName || ''}`.trim()
    const roleLabel = designationOptions[normalizeDesignation(sup.designation)] || sup.designation || ''
    return name ? `${name}${roleLabel ? ` (${roleLabel})` : ''}` : `—`
  }

  /** Member registration screenshot path only (member_master.payment_receipt → uploads/member-reciepts/...) */
  const resolveMemberPaymentReceiptPath = (m) => {
    const raw = m?.payment_receipt || m?.payment_receipt_path || ''
    return String(raw).trim()
  }

  const resolveReceiptUrl = (receiptPath) => {
    const raw = String(receiptPath || '').trim()
    if (!raw) return ''
    if (/^https?:\/\//i.test(raw)) return raw

    const cleanPath = raw.replace(/^\/+/, '')
    if (cleanPath.startsWith('uploads/')) {
      if (apiBaseUrl.includes('/API/')) {
        return `${apiBaseUrl}${cleanPath}`
      }
      return `${window.location.origin}/API/${cleanPath}`
    }
    return `${apiBaseUrl}${cleanPath}`
  }

  const lookupAddressByPin = async (pinValue) => {
    const pin = normalizePinCode(pinValue)
    if (pin.length !== 6) return

    try {
      setLoadingAddress(true)
      const response = await axios.get(`https://api.postalpincode.in/pincode/${pin}`)
      const postOffices = response?.data?.[0]?.PostOffice
      const postOffice = chooseBestPostOfficeForPin(postOffices)

      if (!postOffice) {
        setFormData((prev) => ({
          ...prev,
          division: '',
          taluka: '',
          district: '',
          city: '',
          state: '',
        }))
        setAlertMsg({ type: 'danger', message: `No address found for PIN code ${pin}.` })
        return
      }

      const location = resolvePostalHierarchyLocation(postOffice)
      const fallbackDistrict = getPostalFieldValue(postOffice.District)
      const district = location.district || fallbackDistrict
      setFormData((prev) => ({
        ...prev,
        division: location.division,
        taluka: location.taluka,
        district,
        city: district || getPostalFieldValue(postOffice.Name, postOffice.Block),
        state: getPostalFieldValue(postOffice.State),
      }))
    } catch (error) {
      console.error('Error fetching pincode details:', error)
      setAlertMsg({
        type: 'danger',
        message: `Unable to fetch address for PIN code ${pin}. Please check internet and try again.`,
      })
    } finally {
      setLoadingAddress(false)
    }
  }

  const handleDesignationChange = (value) => {
    if (normalizeDesignation(value) === 'am' && !selectedLocationIsManaged) {
      setAlertMsg({
        type: 'danger',
        message: 'Area Manager can be assigned only after selecting a valid Maharashtra division and district.',
      })
      setFormData((prev) => ({
        ...prev,
        designation: '',
        reports_to_role: '',
        reports_to_member_id: '',
      }))
      return
    }

    setFormData((prev) => {
      const next = { ...prev, designation: value }
      const mappedRole = reportingFlowMap[normalizeDesignation(value)] || ''
      if (mappedRole) {
        next.reports_to_role = mappedRole
        next.reports_to_member_id = ''
      } else {
        next.reports_to_role = ''
        next.reports_to_member_id = ''
      }
      return next
    })
  }

  const handleDivisionChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      division: value,
      district: '',
      taluka: '',
      city: '',
      state: value ? 'Maharashtra' : prev.state,
      reports_to_member_id: '',
    }))
  }

  const handleDistrictChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      district: value,
      city: value,
      taluka: '',
      state: value ? 'Maharashtra' : prev.state,
      reports_to_member_id: '',
    }))
  }

  const handleTalukaChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      taluka: value,
      reports_to_member_id: '',
    }))
  }

  const handleSubmit = async () => {
    const action = editMode ? 'update' : 'add'
    const payload = new FormData()
    const normalizedFormData = {
      ...formData,
      action,
      status: normalizeStatus(formData.status),
    }
    if (editMode) normalizedFormData.member_id = selectedId

    Object.entries(normalizedFormData).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        payload.append(key, value)
      }
    })
    if (paymentReceiptFile) {
      payload.append('paymentReceipt', paymentReceiptFile)
    }

    try {
      setIsLoading(true)
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}adminmemberdetails.php`,
        payload,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      )
      setIsLoading(false)

      let data = response.data
      if (typeof data === 'string') {
        try {
          data = JSON.parse(data.replace(/^\/\/\s*/, ''))
        } catch (err) {
          console.error('Failed to parse response JSON:', err)
          setAlertMsg({ type: 'danger', message: 'Invalid server response' })
          return
        }
      }

      if (data.status === 'success') {
        setAlertMsg({ type: 'success', message: data.message })
        setModalVisible(false)
        loadMembers(currentPage, activeTab, selectedDesignation)
        setTimeout(() => setAlertMsg(null), 3000)
      } else {
        setAlertMsg({
          type: 'danger',
          message: data.message || 'Something went wrong',
        })
      }
    } catch (error) {
      setIsLoading(false)
      setAlertMsg({ type: 'danger', message: 'Server error' })
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this member?')) return
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}adminmemberdetails.php`, {
        action: 'delete',
        member_id: id,
      })
      if (res.data.status === 'success') {
        loadMembers(currentPage, activeTab, selectedDesignation)
        setAlertMsg({ type: 'success', message: res.data.message })
      } else {
        setAlertMsg({ type: 'danger', message: res.data.message })
      }
    } catch (error) {
      setAlertMsg({ type: 'danger', message: 'Server error' })
    }
  }

  const handleView = (id) => {
    navigate(`/view-members/${id}`)
  }

  // const hierarchyRoles = [
  //   { key: 'cmd', title: 'CMD', className: 'role-cmd' },
  //   { key: 'md', title: 'MD', className: 'role-md' },
  //   { key: 'am', title: 'AM', className: 'role-am' },
  //   { key: 'dc', title: 'DC', className: 'role-dc' },
  //   // { key: 'tl', title: 'TL', className: 'role-tl' },
  //   // { key: 'tc', title: 'TC', className: 'role-tc' },
  //   { key: 'Aarogyadoot', title: 'Aarogyadoot', className: 'role-adoot' },
  // ]
  const hierarchyRoles = [
    { key: 'cmd', title: 'CMD', className: 'role-cmd' },
    { key: 'md', title: 'MD', className: 'role-md' },
    { key: 'am', title: 'AM', className: 'role-am' },
    { key: 'dc', title: 'DC', className: 'role-dc' },
    { key: 'tl', title: 'TL', className: 'role-tl' },
    { key: 'tc', title: 'TC', className: 'role-tc' },
    { key: 'Aarogyadoot', title: 'Aarogyadoot', className: 'role-adoot' },
  ]

  const displayMembers = filteredMembers

  return (
    <>
      <style>{`
        /* Main page container (matches other admin pages) */
        .modern-members-container {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 8px;
          max-width: 1247px;
          margin-left: auto;
          margin-right: auto;
          border-radius: 10px;
        }

        .modern-page-header {
          background: #ffffff;
          border-radius: 16px;
          padding: 24px;
          margin-bottom: 24px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .modern-page-header h1 {
          font-size: 28px;
          font-weight: 700;
          color: #1a202c;
          margin: 0 0 8px 0;
        }

        .modern-page-header p {
          color: #718096;
          margin: 0;
          font-size: 14px;
        }

        .modern-alert {
          border-radius: 12px;
          padding: 16px 20px;
          margin-bottom: 20px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
          font-weight: 600;
          border: none;
          animation: slideIn 0.3s ease-out;
        }

        .modern-alert.success {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: #ffffff;
        }

        .modern-alert.danger {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: #ffffff;
        }

        @keyframes slideIn {
          from { transform: translateY(-20px); opacity: 0; }
          to   { transform: translateY(0); opacity: 1; }
        }

        .modern-action-bar {
          background: #ffffff;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 16px;
        }

        .modern-create-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #ffffff;
          border: none;
          border-radius: 10px;
          padding: 12px 24px;
          font-weight: 600;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          box-shadow: 0 4px 6px -1px rgba(102, 126, 234, 0.3);
        }

        .modern-create-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 15px -3px rgba(102, 126, 234, 0.4);
          color: #ffffff;
        }

        .modern-search-group {
          display: flex;
          gap: 8px;
          flex: 1;
          max-width: 480px;
        }

        .modern-search-input {
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 16px;
          font-size: 14px;
          transition: all 0.3s ease;
          flex: 1;
        }

        .modern-search-input:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          outline: none;
        }

        .modern-search-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #ffffff;
          border: none;
          border-radius: 10px;
          padding: 10px 20px;
          font-weight: 600;
          font-size: 14px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.3s ease;
          white-space: nowrap;
        }

        .modern-search-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);
          color: #ffffff;
        }

        /* Tab Buttons */
        .tab-buttons {
          display: flex;
          gap: 12px;
          margin-bottom: 20px;
          background: white;
          padding: 16px;
          border-radius: 12px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
          flex-wrap: wrap;
        }

        .tab-btn {
          padding: 10px 20px;
          border: 2px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          color: #4a5568;
        }

        .tab-btn.active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          border-color: transparent;
          color: white;
        }

        .tab-btn:hover:not(.active) {
          border-color: #667eea;
          color: #667eea;
        }

        /* Designation Filter */
        .designation-filter {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 16px;
          background: white;
          padding: 16px;
          border-radius: 12px;
          align-items: center;
        }

        .filter-label {
          font-weight: 600;
          margin-right: 8px;
          color: #4a5568;
          font-size: 14px;
        }

        .filter-badge {
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          cursor: pointer;
          border: 2px solid #e2e8f0;
          background: white;
          transition: all 0.3s ease;
          color: #4a5568;
        }

        .filter-badge.active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-color: transparent;
        }

        .filter-badge:hover {
          border-color: #667eea;
          color: #667eea;
        }

        /* Modern Table for All Members Tab */
        .modern-table-container {
          background: white;
          border-radius: 16px;
          padding: 0;
          margin-bottom: 20px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
          overflow: hidden;
        }

        .modern-table {
          width: 100%;
          margin: 0;
        }

        .modern-table thead th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-weight: 600;
          font-size: 13px;
          padding: 16px 12px;
          border: none;
          text-align: left;
          white-space: nowrap;
        }

        .modern-table tbody tr {
          border-bottom: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .modern-table tbody tr:hover {
          background: rgba(102, 126, 234, 0.05);
        }

        .modern-table tbody td {
          padding: 14px 12px;
          vertical-align: middle;
          font-size: 13px;
          color: #4a5568;
        }

        .designation-badge {
          background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
          color: #667eea;
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          display: inline-block;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 600;
          display: inline-block;
        }

        .status-badge.active {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.15) 100%);
          color: #059669;
        }

        .status-badge.inactive {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%);
          color: #dc2626;
        }

        .modern-edit-btn {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 12px;
          transition: all 0.3s ease;
          margin-right: 8px;
          cursor: pointer;
        }

        .modern-delete-btn {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 16px;
          font-weight: 600;
          font-size: 12px;
          transition: all 0.3s ease;
          cursor: pointer;
        }

        .modern-no-data {
          background: linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(245, 158, 11, 0.1) 100%);
          border: 2px solid rgba(251, 191, 36, 0.3);
          border-radius: 12px;
          padding: 32px;
          text-align: center;
          color: #d97706;
          font-weight: 600;
          font-size: 14px;
        }

        .modern-pagination {
          background: white;
          border-radius: 12px;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.08);
        }

        .modern-pagination-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 10px 20px;
          font-weight: 600;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .modern-pagination-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 6px rgba(102, 126, 234, 0.4);
          color: white;
        }

        .modern-pagination-btn:disabled {
          background: #e2e8f0;
          color: #a0aec0;
          cursor: not-allowed;
        }

        .modern-pagination-text {
          font-weight: 600;
          color: #4a5568;
          font-size: 14px;
        }

        @media (max-width: 768px) {
          .modern-members-container { padding: 16px; }
          .modern-action-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .modern-search-group { max-width: 100%; }
          .modern-table-container { overflow-x: auto; }
          .modern-pagination {
            flex-direction: column;
            gap: 8px;
            text-align: center;
          }
        }
        /* hierarchy / org-chart styles */
        .hierarchy-wrapper {
          display: flex;
          flex-wrap: wrap;
          gap: 24px;
          margin-top: 16px;
        }

        .hierarchy-card {
          flex: 1 1 360px;
          background: #ffffff;
          border-radius: 16px;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.08);
          padding: 20px 24px;
          position: relative;
        }

        .hierarchy-state {
          font-weight: 700;
          font-size: 16px;
          margin-bottom: 12px;
          color: #1f2933;
        }

        .hierarchy-level {
          width: 100%;
          padding: 10px;
          // display: flex;
          justify-content: center;
          margin-bottom: 16px;
        }

        .role-box {
          min-width: 160px;
          background: #ffffff;
          border-radius: 12px;
          box-shadow: 0 3px 8px rgba(15, 23, 42, 0.12);
          overflow: hidden;
          text-align: center;
        }

        .role-title {
          padding: 8px 12px;
          font-size: 14px;
          font-weight: 700;
          color: #ffffff;
        }

        .role-subtitle {
          padding: 10px 12px 6px;
          font-size: 12px;
          color: #4b5563;
        }

        /* role colors */
        .role-cmd .role-title { background: #0b63ce; }
        .role-md  .role-title { background: #2f9cf4; }
        .role-am  .role-title { background: #60a5fa; }
        .role-dc  .role-title { background: #38bdf8; }
        .role-tl  .role-title { background: #34d399; }
        .role-tc  .role-title { background: #22c55e; }
        .role-adoot .role-title { background: #14b8a6; }

        .role-btn {
          margin: 0 0 10px;
          background: #16a34a;
          color: #ffffff;
          border: none;
          border-radius: 999px;
          padding: 6px 14px;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .role-btn:hover {
          background: #15803d;
          transform: translateY(-1px);
        }

        .hierarchy-actions {
          margin-top: 8px;
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .hierarchy-empty {
          width: 100%;
          text-align: center;
          padding: 24px;
          border-radius: 16px;
          background: #fef3c7;
          color: #92400e;
          font-weight: 600;
        }
          /* Modal header – gradient like other pages */
.modern-modal-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 16px 16px 0 0;
  padding: 18px 24px;
  border-bottom: none;
}

.modern-modal-title {
  font-size: 20px;
  font-weight: 700;
  margin: 0;
  color: #ffffff;
}

/* Modal body */
.modern-modal-body {
  padding: 20px 24px;
  background: #f7fafc;
}

/* Form label + input (same as other pages) */
.modern-form-label {
  font-size: 13px;
  font-weight: 600;
  color: #4a5568;
  margin-bottom: 6px;
  display: block;
}

.modern-form-input {
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 14px;
  transition: all 0.3s ease;
  width: 100%;
}

.modern-form-input:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  outline: none;
}

/* Submit button */
.modern-submit-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border: none;
  border-radius: 10px;
  padding: 10px 26px;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s ease;
}

.modern-submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(102, 126, 234, 0.4);
  color: #ffffff;
}

.modern-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}


        @media (max-width: 768px) {
          .modern-members-container {
            padding: 16px;
          }
          .modern-action-bar {
            flex-direction: column;
            align-items: stretch;
          }
          .modern-search-group {
            max-width: 100%;
          }
          .modern-pagination {
            flex-direction: column;
            gap: 8px;
            text-align: center;
          }
          .hierarchy-card {
            padding: 16px;
          }
        }
      `}</style>

      <div className="modern-members-container">
        {/* Page header like other pages */}
        <div className="modern-page-header">
          <h1>Manage Members</h1>
          <p>View and manage Aarogyadoot members by different categories</p>
        </div>

        {/* Alert message in same style */}
        {alertMsg && (
          <div className={`modern-alert ${alertMsg.type}`}>
            {alertMsg.message}
            <button
              onClick={() => setAlertMsg(null)}
              style={{
                background: 'none',
                border: 'none',
                color: 'white',
                float: 'right',
                fontSize: '20px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              ×
            </button>
          </div>
        )}

        {/* Tabs */}
        <div className="tab-buttons">
          <button
            className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => handleTabChange('all')}
          >
            All Members
          </button>
          <button
            className={`tab-btn ${activeTab === 'designation' ? 'active' : ''}`}
            onClick={() => handleTabChange('designation')}
          >
            By Designation
          </button>
        </div>

        {/* Designation Filter - Only show in designation tab */}
        {activeTab === 'designation' && (
          <div className="designation-filter">
            <span className="filter-label">Filter by Designation:</span>
            {Object.entries(designationOptions).map(([key, label]) => (
              <button
                key={key}
                className={`filter-badge ${selectedDesignation === key ? 'active' : ''}`}
                onClick={() => handleDesignationFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Action bar: Create New + Search */}
        <div className="modern-action-bar">
          <button type="button" className="modern-create-btn" onClick={() => openModal()}>
            <CIcon icon={cilPlus} /> Create New Member
          </button>

          <div className="modern-search-group">
            <input
              className="modern-search-input"
              placeholder="Search by name, mobile, email..."
              value={searchString}
              onChange={(e) => setSearchString(e.target.value)}
            />
            <button type="button" className="modern-search-btn" onClick={handleSearch}>
              <CIcon icon={cilSearch} /> Search
            </button>
          </div>
        </div>

        {/* Members Table - Show based on active tab */}
        {activeTab === 'all' ? (
          <>
            <div className="modern-table-container">
              <div className="table-responsive">
                <table className="modern-table">
                  <thead>
                    <tr>
                      <th>Sr No</th>
                      <th>Aarogyadoot ID</th>
                      <th>First Name</th>
                      <th>Last Name</th>
                      <th>Mobile</th>
                      <th>Email</th>
                      {/* <th>City</th> */}
                      <th>District</th>
                      <th>Designation</th>
                      <th>Reports To</th>
                      <th>Status</th>
                      <th>Payment Receipt</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayMembers.length > 0 ? (
                      displayMembers.map((m, index) => (
                        <tr key={m.member_id}>
                          <td>{(currentPage - 1) * 10 + index + 1}</td>
                          <td style={{ fontWeight: '600', color: '#667eea' }}>
                            {m.aarogyadootIdNumber}
                          </td>
                          <td>{m.firstName}</td>
                          <td>{m.lastName}</td>
                          <td>{m.mobileNumber}</td>
                          <td>{m.email}</td>
                          {/* <td>{m.city}</td> */}
                          <td>{m.district}</td>
                          <td>
                            <span className="designation-badge">
                              {designationOptions[m.designation] || m.designation}
                            </span>
                          </td>
                          <td style={{ fontSize: '13px', color: '#4a5568', maxWidth: '200px' }}>
                            {resolveReportsToLabel(m)}
                          </td>
                          <td>
                            <span className={`status-badge ${normalizeStatus(m.status)}`}>
                              {normalizeStatus(m.status)}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            {(() => {
                              const receiptPath = resolveMemberPaymentReceiptPath(m)
                              return (
                                <button
                                  type="button"
                                  className="modern-edit-btn"
                                  onClick={() => {
                                    setSelectedReceipt(receiptPath || null)
                                    setReceiptModalVisible(true)
                                  }}
                                  title={
                                    receiptPath
                                      ? 'View payment receipt screenshot'
                                      : 'No payment receipt on file'
                                  }
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    opacity: receiptPath ? 1 : 0.65,
                                  }}
                                >
                                  <CIcon icon={cilZoom} />
                                  <span>View</span>
                                </button>
                              )
                            })()}
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <button className="modern-edit-btn" onClick={() => openModal(m)}>
                              <CIcon icon={cilPencil} />
                            </button>
                            <button
                              className="modern-delete-btn"
                              onClick={() => handleDelete(m.member_id)}
                            >
                              <CIcon icon={cilTrash} />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="12">
                          <div className="modern-no-data">
                            No members found. Try adjusting your search.
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination with shared design */}
              <div className="modern-pagination">
                <button
                  type="button"
                  className="modern-pagination-btn"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  Previous
                </button>
                <span className="modern-pagination-text">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  className="modern-pagination-btn"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Designation View - Show members filtered by selected designation */
          <>
            {selectedDesignation ? (
              <div
                style={{
                  background: 'white',
                  borderRadius: '16px',
                  padding: '20px',
                  marginBottom: '20px',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.08)',
                }}
              >
                <div
                  style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    color: '#1a202c',
                    marginBottom: '8px',
                  }}
                >
                  {designationOptions[selectedDesignation]} Members
                </div>
                <div
                  style={{
                    fontSize: '14px',
                    color: '#718096',
                    marginBottom: '20px',
                  }}
                >
                  Total: <strong>{totalCount}</strong> {totalCount === 1 ? 'member' : 'members'}
                </div>

                {filteredMembers.length > 0 ? (
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                      gap: '20px',
                    }}
                  >
                    {filteredMembers.map((member) => (
                      <div
                        key={member.member_id}
                        style={{
                          background: '#f9fafb',
                          border: '2px solid #e2e8f0',
                          borderRadius: '12px',
                          padding: '16px',
                          transition: 'all 0.3s ease',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.borderColor = '#667eea'
                          e.currentTarget.style.boxShadow = '0 4px 12px rgba(102, 126, 234, 0.15)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.borderColor = '#e2e8f0'
                          e.currentTarget.style.boxShadow = 'none'
                        }}
                      >
                        <div
                          style={{
                            fontSize: '16px',
                            fontWeight: '700',
                            color: '#1a202c',
                            marginBottom: '8px',
                          }}
                        >
                          {member.firstName} {member.lastName}
                        </div>
                        <div
                          style={{
                            fontSize: '13px',
                            color: '#718096',
                            marginBottom: '12px',
                            lineHeight: '1.6',
                          }}
                        >
                          <div>
                            <strong>ID:</strong> {member.aarogyadootIdNumber}
                          </div>
                          <div>
                            <strong>Mobile:</strong> {member.mobileNumber}
                          </div>
                          <div>
                            <strong>Email:</strong> {member.email}
                          </div>
                          <div>
                            <strong>City:</strong> {member.district}
                          </div>
                          <div>
                            <strong>District:</strong> {member.district}
                          </div>
                          <div>
                            <strong>Reports to:</strong> {resolveReportsToLabel(member)}
                          </div>
                        </div>
                        <div
                          style={{
                            display: 'inline-block',
                            background:
                              normalizeStatus(member.status) === 'active'
                                ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.15) 100%)'
                                : 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(220, 38, 38, 0.15) 100%)',
                            color:
                              normalizeStatus(member.status) === 'active' ? '#059669' : '#dc2626',
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '11px',
                            fontWeight: '600',
                            marginBottom: '12px',
                          }}
                        >
                          {normalizeStatus(member.status)}
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            gap: '8px',
                            marginTop: '12px',
                          }}
                        >
                          <button
                            className="modern-edit-btn"
                            onClick={() => openModal(member)}
                            style={{ flex: 1 }}
                          >
                            <CIcon icon={cilPencil} /> Edit
                          </button>
                          <button
                            className="modern-delete-btn"
                            onClick={() => handleDelete(member.member_id)}
                            style={{ flex: 1 }}
                          >
                            <CIcon icon={cilTrash} /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="modern-no-data">
                    No members found with {designationOptions[selectedDesignation]} designation.
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  background:
                    'linear-gradient(135deg, rgba(251, 191, 36, 0.1) 0%, rgba(245, 158, 11, 0.1) 100%)',
                  border: '2px solid rgba(251, 191, 36, 0.3)',
                  borderRadius: '12px',
                  padding: '32px',
                  textAlign: 'center',
                  color: '#d97706',
                  fontWeight: '600',
                  fontSize: '14px',
                }}
              >
                Select a designation from above to view members
              </div>
            )}
          </>
        )}

        {/* Modal for add/edit */}
        <CModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          size={activeTab === 'all' ? 'xl' : 'lg'}
        >
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              {editMode ? 'Edit' : 'Add'} Member
            </CModalTitle>
          </CModalHeader>

          <CModalBody className="modern-modal-body">
            <form onSubmit={handleSubmit}>
              <div className="row">
                {activeTab === 'all' ? (
                  <>                    {[
                      ['firstName', 'First Name', true],
                      ['middleName', 'Middle Name', false],
                      ['lastName', 'Last Name', false],
                      ['mobileNumber', 'Mobile Number', true],
                      ['email', 'Email', true],
                      ['addressLine1', 'Address Line 1', false],
                      ['addressLine2', 'Address Line 2', false],
                      ['pinCode', 'PIN Code', false],
                    ].map(([name, label, required]) => (
                      <div className="col-md-6 mb-3" key={name}>
                        <label className="modern-form-label">{label}</label>
                        <input
                          className="modern-form-input"
                          name={name}
                          value={formData[name] || ''}
                          onChange={(e) => setFormData({ ...formData, [name]: e.target.value })}
                          required={required}
                          maxLength={name === 'pinCode' ? 6 : undefined}
                        />
                        {name === 'pinCode' && loadingAddress && (
                          <div className="small text-muted mt-1">
                            Updating division, district, taluka and state from PIN code...
                          </div>
                        )}
                      </div>
                    ))}

                    <div className="col-md-6 mb-3">
                      <label className="modern-form-label">State</label>
                      <input
                        className="modern-form-input"
                        name="state"
                        value={formData.state || ''}
                        readOnly
                      />
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="modern-form-label">Division</label>
                      <select
                        className="modern-form-input"
                        name="division"
                        value={formData.division || ''}
                        onChange={(e) => handleDivisionChange(e.target.value)}
                        required
                      >
                        <option value="">Select Division</option>
                        {divisionOptions.map((division) => (
                          <option key={division} value={division}>
                            {division}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="modern-form-label">District</label>
                      <select
                        className="modern-form-input"
                        name="district"
                        value={formData.district || ''}
                        onChange={(e) => handleDistrictChange(e.target.value)}
                        disabled={!formData.division}
                        required
                      >
                        <option value="">
                          {formData.division ? 'Select District' : 'Select Division First'}
                        </option>
                        {districtOptions.map((district) => (
                          <option key={district} value={district}>
                            {district}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="modern-form-label">Taluka</label>
                      <select
                        className="modern-form-input"
                        name="taluka"
                        value={formData.taluka || ''}
                        onChange={(e) => handleTalukaChange(e.target.value)}
                        disabled={!formData.district}
                        required
                      >
                        <option value="">
                          {formData.district ? 'Select Taluka' : 'Select District First'}
                        </option>
                        {talukaOptions.map((taluka) => (
                          <option key={taluka} value={taluka}>
                            {taluka}
                          </option>
                        ))}
                      </select>
                    </div>

                    
                    <div className="col-md-6 mb-3">
                      <label className="modern-form-label">Designation</label>
                      <select
                        className="modern-form-input"
                        name="designation"
                        value={formData.designation}
                        onChange={(e) => handleDesignationChange(e.target.value)}
                        required
                      >
                        <option value="">Select Designation</option>
                        {Object.entries(designationOptions).map(([key, label]) => (
                          <option key={key} value={key} disabled={key === 'am' && !selectedLocationIsManaged}>
                            {label}
                          </option>
                        ))}
                      </select>
                      {!selectedLocationIsManaged && (
                        <div className="small text-muted mt-1">
                          Select a valid Maharashtra division and district before assigning Area Manager.
                        </div>
                      )}
                    </div>

                    {/* Reporting flow: AD->TC, TC->DC, DC->AM, AM->CMD */}
                    {targetReportsRole && (
                      <>
                        <div className="col-md-6 mb-3">
                          <label className="modern-form-label">Reports To</label>
                          <select
                            className="modern-form-input"
                            name="reports_to_role"
                            value={formData.reports_to_role || targetReportsRole}
                            onChange={(e) =>
                              setFormData({ ...formData, reports_to_role: e.target.value })
                            }
                            required
                          >
                            {reportingRoleOptions.map((role) => (
                              <option key={role.value} value={role.value}>
                                {role.value === 'cmd' ? 'CM (Chief Managing Director)' : role.label}
                              </option>
                            ))}
                          </select>
                        </div>

                        {selectedDesignationKey !== 'am' && (
                          <div className="col-md-6 mb-3">
                            <label className="modern-form-label">
                              {formData.reports_to_role === 'tc'
                                ? 'Select Taluka Coordinator Name'
                                : `Select ${formData.reports_to_role ? designationOptions[formData.reports_to_role] || formData.reports_to_role.toUpperCase() : 'Member'} Name`}
                            </label>
                            <select
                              className="modern-form-input"
                              name="reports_to_member_id"
                              value={formData.reports_to_member_id || ''}
                              onChange={(e) =>
                                setFormData({ ...formData, reports_to_member_id: e.target.value })
                              }
                              required
                            >
                              <option value="">
                                {formData.reports_to_role === 'tc'
                                  ? 'Select Taluka Coordinator'
                                  : `Select ${formData.reports_to_role ? designationOptions[formData.reports_to_role] || formData.reports_to_role.toUpperCase() : 'Member'}`}
                              </option>
                              {reportingMemberOptionsForSelect.map((member) => (
                                <option key={member.value} value={member.value}>
                                  {member.label}
                                </option>
                              ))}
                            </select>
                            <p
                              className="small text-muted mt-1 mb-0"
                              style={{ fontSize: '12px', lineHeight: 1.4 }}
                            >
                              {reportingLocationText}
                            </p>
                            {reportingMembersLoading && (
                              <p
                                className="small text-muted mt-1 mb-0"
                                style={{ fontSize: '12px', lineHeight: 1.4 }}
                              >
                                Loading matching members...
                              </p>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    <div className="col-md-6 mb-3">
                      <label className="modern-form-label">Status</label>
                      <select
                        className="modern-form-input"
                        name="status"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        required
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>

                    <div className="col-md-6 mb-3">
                      <label className="modern-form-label">Payment Receipt</label>
                      <input
                        ref={paymentReceiptInputRef}
                        className="modern-form-input"
                        type="file"
                        accept="image/jpeg,image/png,image/gif,image/webp,application/pdf"
                        onChange={(e) => setPaymentReceiptFile(e.target.files?.[0] || null)}
                      />
                      {paymentReceiptFile ? (
                        <div className="small mt-1" style={{ color: '#15803d', fontWeight: 600 }}>
                          Selected: {paymentReceiptFile.name}
                        </div>
                      ) : resolveMemberPaymentReceiptPath(formData) ? (
                        <div
                          className="small mt-2"
                          style={{
                            background: '#fff7cc',
                            color: '#92400e',
                            border: '1px solid #facc15',
                            borderRadius: '8px',
                            padding: '8px 10px',
                            fontWeight: 700,
                          }}
                        >
                          A receipt is already saved. Upload a new file to replace it.
                        </div>
                      ) : (
                        <div className="small text-muted mt-1">
                          Upload JPG, PNG, GIF, WebP or PDF up to 5MB.
                        </div>
                      )}
                    </div>

                    {['password', 'confirmPassword'].map((field) => (
                      <div className="col-md-6 mb-3" key={field}>
                        <label className="modern-form-label">
                          {field === 'password' ? 'Password' : 'Confirm Password'}
                        </label>
                        <input
                          className="modern-form-input"
                          type="password"
                          name={field}
                          value={formData[field]}
                          onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                          required={!editMode || formData.password !== ''}
                        />
                      </div>
                    ))}
                  </>
                ) : (
                  <>
                    {[
                      { key: 'state', label: 'State' },
                      // { key: 'cmd', label: 'Chief Managing Director' },
                      { key: 'md', label: 'Managing Director' },
                      { key: 'am', label: 'Area Manager' },
                      { key: 'dc', label: 'District Coordinator' },
                      { key: 'tl', label: 'Taluka Leader' },
                      { key: 'tc', label: 'Taluka Coordinator' },
                      { key: 'Aarogyadoot', label: 'Aarogyadoot' },
                    ].map(({ key, label }) => (
                      <div className="col-md-6 mb-3" key={key}>
                        <label className="modern-form-label">{label}</label>
                        <CFormInput
                          className="modern-form-input"
                          value={formData[key]}
                          onChange={(e) => setFormData({ ...formData, [key]: e.target.value })}
                          placeholder={`Enter ${label}`}
                        />
                      </div>
                    ))}
                  </>
                )}

                <div className="col-12 d-flex justify-content-end mt-2">
                  <button
                    type="button"
                    className="modern-submit-btn"
                    onClick={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <CSpinner size="sm" /> Processing...
                      </>
                    ) : editMode ? (
                      'Update Member'
                    ) : (
                      'Save Member'
                    )}
                  </button>
                </div>
              </div>
            </form>
          </CModalBody>
        </CModal>

        {/* Payment Receipt Modal */}
        <CModal
          visible={receiptModalVisible}
          onClose={() => setReceiptModalVisible(false)}
          size="lg"
        >
          <CModalHeader className="modern-modal-header">
            <CModalTitle className="modern-modal-title">
              Payment receipt (screenshot) — ₹550
            </CModalTitle>
          </CModalHeader>

          <CModalBody
            className="modern-modal-body"
            style={{ textAlign: 'center', padding: '30px' }}
          >
            {selectedReceipt && String(selectedReceipt).trim() ? (
              <>
                {(() => {
                  const fullUrl = resolveReceiptUrl(selectedReceipt)

                  return (
                    <>
                      <img
                        src={fullUrl}
                        alt="Payment Receipt"
                        style={{
                          maxWidth: '100%',
                          maxHeight: '600px',
                          borderRadius: '12px',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                          marginBottom: '16px',
                        }}
                        onError={(e) => {
                          console.error('Failed to load receipt image:', fullUrl)
                          e.target.src =
                            'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 300 300%22%3E%3Crect fill=%22%23f0f0f0%22 width=%22300%22 height=%22300%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2220%22 fill=%22%23999%22%3EReceipt Not Found%3C/text%3E%3C/svg%3E'
                        }}
                      />
                      <div style={{ marginTop: '16px' }}>
                        <a
                          href={fullUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'inline-block',
                            padding: '10px 20px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            textDecoration: 'none',
                            borderRadius: '8px',
                            fontWeight: '600',
                            fontSize: '14px',
                          }}
                        >
                          Download Receipt
                        </a>
                      </div>
                    </>
                  )
                })()}
              </>
            ) : (
              <div style={{ color: '#718096', fontWeight: '600' }}>
                No payment receipt uploaded for this member.
              </div>
            )}
          </CModalBody>
        </CModal>
      </div>
    </>
  )
}

export default AdminManageMembers













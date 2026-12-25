import React, { useEffect, useState } from 'react'
import axios from 'axios'
import { CAlert, CBadge, CButton, CSpinner } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilReload, cilSearch } from '@coreui/icons'

const statusColors = {
  Pending: 'warning',
  Confirmed: 'success',
  Completed: 'primary',
  Close: 'secondary',
  Cancelled: 'danger',
}

const formatDate = (value) => {
  if (!value) return 'N/A'

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString()
}

const extractTimeFromDetails = (details = '') => {
  const timeMatch = String(details).match(/Time:\s*([^|]+)/i)
  return timeMatch ? timeMatch[1].trim() : ''
}

const extractDiseaseDetails = (details = '') => {
  const rawDetails = String(details).trim()
  if (!rawDetails) return 'N/A'

  const [firstSegment] = rawDetails.split('|')
  const cleaned = firstSegment.replace(/^Symptoms?:\s*/i, '').trim()

  return cleaned || rawDetails
}

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([])
  const [filteredAppointments, setFilteredAppointments] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchString, setSearchString] = useState('')
  const [showMessage, setShowMessage] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 10

  const loadAppointments = async () => {
    setIsLoading(true)

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}get-appointments.php`, {})
      const appointmentList = Array.isArray(response.data?.appointments)
        ? response.data.appointments
        : []

      setAppointments(appointmentList)
      setFilteredAppointments(appointmentList)
      setCurrentPage(1)
      setShowMessage('')
    } catch (error) {
      console.error('Error loading appointments:', error)
      setShowMessage(
        error?.response?.data?.message || 'Error loading appointments. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAppointments()
  }, [])

  useEffect(() => {
    const query = searchString.trim().toLowerCase()

    if (!query) {
      setFilteredAppointments(appointments)
      setCurrentPage(1)
      return
    }

    setFilteredAppointments(
      appointments.filter((appointment) => {
        const patientName =
          (appointment.patient_name || '').trim() ||
          `${appointment.firstName || ''} ${appointment.lastName || ''}`.trim()
        const vendorName = appointment.vendorFirmName || appointment.vendorName || ''

        return [
          appointment.vendor_service_appointment_id,
          patientName,
          appointment.relation,
          appointment.aarogyadootUserId,
          vendorName,
          appointment.aarogyadootVendorId,
          appointment.vendor_id,
          appointment.appointment_added_at,
          appointment.added_at,
          appointment.appointment_date,
          appointment.details,
          appointment.status,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query)
      }),
    )
    setCurrentPage(1)
  }, [appointments, searchString])

  const totalPages = Math.max(1, Math.ceil(filteredAppointments.length / pageSize))
  const startIndex = (currentPage - 1) * pageSize
  const paginatedAppointments = filteredAppointments.slice(startIndex, startIndex + pageSize)

  const handleDeleteAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to delete this appointment?')) {
      return
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}delete-appointment.php`, {
        appointmentId,
      })

      if (response.data?.status === 'success') {
        setShowMessage('')
        await loadAppointments()
      } else {
        setShowMessage(response.data?.message || 'Failed to delete appointment.')
      }
    } catch (error) {
      console.error('Error deleting appointment:', error)
      setShowMessage(
        error?.response?.data?.message || 'Error deleting appointment. Please try again.',
      )
    }
  }

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <CSpinner />
      </div>
    )
  }

  return (
    <div className="modern-appointments-container">
      <style>{`
        .modern-appointments-container {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          padding: 24px;
          max-width: 1247px !important;
          margin-left: auto !important;
          margin-right: auto !important;
          padding-left: 0.5rem !important;
          padding-right: 0.5rem !important;
        }

        .appointments-card,
        .appointments-toolbar,
        .appointments-table-wrap {
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .appointments-card {
          padding: 24px;
          margin-bottom: 24px;
        }

        .appointments-card h1 {
          font-size: 28px;
          font-weight: 700;
          color: #1a202c;
          margin: 0 0 8px 0;
        }

        .appointments-card p {
          color: #718096;
          margin: 0;
          font-size: 14px;
        }

        .appointments-toolbar {
          padding: 20px;
          margin-bottom: 20px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
        }

        .appointments-search {
          display: flex;
          gap: 8px;
          flex: 1;
          min-width: 280px;
        }

        .appointments-search input {
          border: 2px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 16px;
          font-size: 14px;
          flex: 1;
        }

        .appointments-search input:focus {
          border-color: #667eea;
          outline: none;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.12);
        }

        .appointments-refresh-btn {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 10px;
          padding: 10px 18px;
          font-weight: 600;
        }

        .appointments-table-wrap {
          overflow-x: auto;
          overflow-y: hidden;
          -webkit-overflow-scrolling: touch;
        }

        .appointments-table {
          width: 100%;
          min-width: 1500px;
          margin: 0;
        }

        .appointments-table thead th {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          font-weight: 600;
          font-size: 13px;
          padding: 16px 12px;
          border: none;
          white-space: nowrap;
        }

        .appointments-table tbody td {
          padding: 14px 12px;
          vertical-align: middle;
          font-size: 13px;
          color: #4a5568;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }

        .appointments-empty {
          text-align: center;
          padding: 32px 20px;
          color: #718096;
        }

        .appointments-delete-btn {
          background: linear-gradient(135deg, #ef4444 0%, #b91c1c 100%);
          color: white;
          border: none;
          border-radius: 8px;
          padding: 8px 14px;
          font-weight: 600;
          font-size: 12px;
        }

        .appointments-delete-btn:hover {
          filter: brightness(0.95);
        }

        .appointments-pagination {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 18px;
          padding: 18px 20px 8px;
          background: white;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
        }

        .appointments-pagination button {
          border: none;
          border-radius: 10px;
          padding: 10px 18px;
          font-weight: 600;
        }

        .appointments-pagination button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .appointments-pagination-text {
          color: #475569;
          font-size: 14px;
          font-weight: 600;
        }
      `}</style>

      {showMessage && <CAlert color="danger">{showMessage}</CAlert>}

      <div className="appointments-card">
        <h1>Appointments</h1>
        <p>View all patient appointments from the admin dashboard.</p>
      </div>

      <div className="appointments-toolbar">
        <div className="appointments-search">
          <input
            type="text"
            placeholder="Search by patient, vendor, mobile, status or details..."
            value={searchString}
            onChange={(event) => setSearchString(event.target.value)}
          />
          <CButton color="light" disabled>
            <CIcon icon={cilSearch} />
          </CButton>
        </div>

        <CButton className="appointments-refresh-btn" onClick={loadAppointments}>
          <CIcon icon={cilReload} className="me-2" />
          Refresh
        </CButton>
      </div>

      <div className="appointments-table-wrap table-responsive">
        <table className="appointments-table">
          <thead>
            <tr>
              <th>Appointment ID</th>
              <th>Patient Name</th>
              <th>Relation</th>
              <th>Aarogyadoot User ID</th>
              <th>Vendor Name</th>
              <th>Vendor ID</th>
              <th>Book Appointment Date</th>
              <th>Appointment Date&Time</th>
              <th>Disease Details</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedAppointments.length > 0 ? (
              paginatedAppointments.map((appointment) => (
                <tr key={appointment.vendor_service_appointment_id}>
                  <td>{appointment.vendor_service_appointment_id}</td>
                  <td>
                    {(appointment.patient_name || '').trim() ||
                      `${appointment.firstName || ''} ${appointment.lastName || ''}`.trim() ||
                      'N/A'}
                  </td>
                  <td>{appointment.relation || 'N/A'}</td>
                  <td>{appointment.aarogyadootUserId || 'N/A'}</td>
                  <td>{appointment.vendorFirmName || appointment.vendorName || 'N/A'}</td>
                  <td>{appointment.aarogyadootVendorId || appointment.vendor_id || 'N/A'}</td>
                  <td>{formatDate(appointment.appointment_added_at || appointment.added_at)}</td>
                  <td>
                    {formatDate(appointment.appointment_date)}
                    {extractTimeFromDetails(appointment.details)
                      ? ` ${extractTimeFromDetails(appointment.details)}`
                      : ''}
                  </td>
                  <td>{extractDiseaseDetails(appointment.details)}</td>
                  <td>
                    <CBadge color={statusColors[appointment.status] || 'secondary'}>
                      {appointment.status || 'Unknown'}
                    </CBadge>
                  </td>
                  <td>
                    <CButton
                      className="appointments-delete-btn"
                      onClick={() => handleDeleteAppointment(appointment.vendor_service_appointment_id)}
                    >
                      Delete
                    </CButton>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="11" className="appointments-empty">
                  No appointments found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {filteredAppointments.length > 0 && (
        <div className="appointments-pagination">
          <CButton
            color="light"
            onClick={() => setCurrentPage((page) => Math.max(page - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </CButton>
          <span className="appointments-pagination-text">
            Page {currentPage} of {totalPages}
          </span>
          <CButton
            color="light"
            onClick={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </CButton>
        </div>
      )}
    </div>
  )
}

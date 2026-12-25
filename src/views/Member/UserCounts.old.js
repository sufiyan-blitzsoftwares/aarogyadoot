import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import {
  CCard, CCardBody, CCardHeader, CTable, CTableBody, CTableHead, CTableRow,
  CTableHeaderCell, CTableDataCell, CSpinner, CAlert, CFormInput, CInputGroup,
  CInputGroupText, CBadge, CButton, CContainer, CRow, CCol
} from '@coreui/react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Vendor-like responsive styles
const responsiveStyles = `
  .user-counts-wrapper {
    background: linear-gradient(135deg, #0db9b9 0%, #026f8e 100%);
    border-radius: 16px;
    padding: 0;
    margin-bottom: 20px;
    box-shadow: 0 10px 40px rgba(13, 180, 185, 0.2);
    overflow: hidden;
  }

  .user-counts-header-section {
    background: linear-gradient(135deg, #0db9b9 0%, #026f8e 100%);
    color: white;
    padding: 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 20px;
  }

  .user-counts-title {
    font-size: 1.5rem;
    font-weight: 800;
    letter-spacing: 0.5px;
    margin: 0;
    flex: 1;
    min-width: 200px;
  }

  .user-counts-top-controls {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    align-items: center;
  }

  .user-counts-top-controls button {
    padding: 10px 24px;
    border: none;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .btn-create {
    background: white;
    color: #0db9b9;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }

  .btn-create:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
  }

  .user-counts-body {
    background: white;
    padding: 24px;
  }

  .user-counts-search-section {
    display: flex;
    gap: 12px;
    margin-bottom: 24px;
    align-items: center;
    flex-wrap: wrap;
  }

  .user-counts-search-input {
    flex: 1;
    min-width: 250px;
    padding: 12px 16px;
    border: 1px solid #e0e7ff;
    border-radius: 8px;
    font-size: 0.95rem;
    transition: all 0.3s ease;
  }

  .user-counts-search-input:focus {
    outline: none;
    border-color: #0db9b9;
    box-shadow: 0 0 0 3px rgba(13, 180, 185, 0.1);
  }

  .user-counts-table-wrapper {
    overflow-x: auto;
    border-radius: 12px;
    border: 1px solid #e0e7ff;
  }

  .user-counts-table {
    width: 100%;
    border-collapse: collapse;
    background: white;
  }

  .user-counts-table thead {
    background: linear-gradient(135deg, #0db9b9 0%, #026f8e 100%);
  }

  .user-counts-table thead th {
    color: white;
    font-weight: 700;
    padding: 16px 12px;
    font-size: 0.9rem;
    text-align: left;
    border: none;
    letter-spacing: 0.3px;
  }

  .user-counts-table tbody tr {
    border-bottom: 1px solid #e0e7ff;
    transition: all 0.3s ease;
  }

  .user-counts-table tbody tr:hover {
    background-color: #f0fffe;
  }

  .user-counts-table td {
    padding: 14px 12px;
    font-size: 0.9rem;
    vertical-align: middle;
    color: #334155;
  }

  .user-counts-actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .user-counts-actions button {
    padding: 8px 12px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.85rem;
    transition: all 0.3s ease;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .btn-edit {
    background: #f59e0b;
    color: white;
  }

  .btn-edit:hover {
    background: #d97706;
    transform: translateY(-2px);
  }

  .btn-delete {
    background: #dc2626;
    color: white;
  }

  .btn-delete:hover {
    background: #991b1b;
    transform: translateY(-2px);
  }

  .user-status-badge {
    display: inline-block;
    padding: 6px 12px;
    border-radius: 20px;
    font-weight: 600;
    font-size: 0.8rem;
  }

  .status-active {
    background: #d1fae5;
    color: #065f46;
  }

  .status-inactive {
    background: #fee2e2;
    color: #991b1b;
  }

  .user-counts-empty {
    text-align: center;
    padding: 60px 20px;
    color: #94a3b8;
  }

  .user-counts-empty-icon {
    font-size: 3rem;
    margin-bottom: 12px;
  }

  .user-counts-empty-text {
    font-size: 1.1rem;
    font-weight: 500;
  }

  .user-counts-spinner {
    text-align: center;
    padding: 60px 20px;
    color: #0db9b9;
  }

  .user-counts-spinner svg {
    width: 48px;
    height: 48px;
    margin-bottom: 16px;
  }

  @media (max-width: 1024px) {
    .user-counts-header-section {
      flex-direction: column;
      align-items: flex-start;
      gap: 16px;
    }

    .user-counts-title {
      width: 100%;
    }

    .user-counts-search-section {
      flex-direction: column;
    }

    .user-counts-search-input {
      width: 100%;
    }
  }

  @media (max-width: 768px) {
    .user-counts-header-section {
      padding: 20px;
    }

    .user-counts-title {
      font-size: 1.2rem;
    }

    .user-counts-body {
      padding: 16px;
    }

    .user-counts-table th,
    .user-counts-table td {
      padding: 12px 8px;
      font-size: 0.85rem;
    }

    .user-counts-top-controls button {
      padding: 8px 16px;
      font-size: 0.85rem;
    }

    .user-counts-actions button {
      padding: 6px 10px;
      font-size: 0.75rem;
    }
  }

  @media (max-width: 576px) {
    .user-counts-wrapper {
      border-radius: 12px;
    }

    .user-counts-header-section {
      padding: 16px;
    }

    .user-counts-title {
      font-size: 1.1rem;
    }

    .user-counts-body {
      padding: 12px;
    }

    .user-counts-table th,
    .user-counts-table td {
      padding: 10px 6px;
      font-size: 0.75rem;
    }

    .user-counts-actions {
      flex-direction: column;
      gap: 4px;
    }

    .user-counts-actions button {
      width: 100%;
      justify-content: center;
    }
  }
`;

if (typeof document !== 'undefined') {
  const s = document.createElement('style');
  s.textContent = responsiveStyles;
  document.head.appendChild(s);
}

const UserCounts = () => {
  const { memberId: routeMemberId } = useParams();
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  
  // Get member_id from extraDetails (try multiple possible field names)
  const loggedInMemberId = userInfo.extraDetails?.member_id || 
                           userInfo.extraDetails?.id || 
                           userInfo.extraDetails?.login_id ||
                           userInfo.login_id;
  
  const userRole = userInfo?.userRole;

  const [matchedData, setMatchedData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [showAll, setShowAll] = useState(false);

  const fetchData = async (searchString = '', all = false) => {
  setLoading(true);
  setError(null);

  try {
    // Determine the member_id to filter by
    let memberId = null;
    
    if (userRole === 'admin') {
      // Admin can view all or filter by specific member
      memberId = all ? null : routeMemberId;
      console.log('Admin mode - memberId:', memberId);
    } else if (userRole === 'member') {
      // Members always see only their own users (never show all)
      memberId = loggedInMemberId;
      console.log('Member mode - loggedInMemberId:', loggedInMemberId);
    }

    console.log('Fetching users with memberId:', memberId, 'search:', searchString);

    const res = await axios.post(`${import.meta.env.VITE_API_URL}get-user-member-counts.php`, {
      userRole,
      search: searchString,
      member_id: memberId
    });

    console.log('API Response:', res.data);

    if (res.data.status === 'success') {
      let data = res.data.data || [];
      
      // Additional client-side filtering for members to ensure they only see their users
      if (userRole === 'member' && loggedInMemberId) {
        data = data.filter(item => {
          const itemMemberId = item.member_id || item.memberId || item.created_by;
          return itemMemberId == loggedInMemberId || !itemMemberId; // Keep items that match member_id
        });
        console.log('After member filter, count:', data.length);
      }
      
      setMatchedData(data);
    } else {
      setError(res.data.message || 'No records found');
    }
  } catch (err) {
    console.error('Error fetching user-member data:', err);
    setError('Error fetching data');
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    console.log('UserCounts mounted');
    console.log('userRole:', userRole);
    console.log('loggedInMemberId:', loggedInMemberId);
    console.log('userInfo:', userInfo);
    fetchData();
  }, [routeMemberId]);

  const getBadgeColor = (status) => {
    const val = status?.toLowerCase();
    if (val === 'paid') return 'success';
    if (val === 'pending') return 'warning';
    return 'secondary';
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(matchedData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'User Member Data');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const dataBlob = new Blob([excelBuffer], { type: 'application/octet-stream' });
    saveAs(dataBlob, 'user_member_data.xlsx');
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    const headers = [['Aarogyadoot ID', 'User Name', 'Member Name', 'Email', 'Mobile', 'Payment Status']];
    const rows = matchedData.map(item => [
      item.aarogyadootIdNumber,
      item.userName,
      item.memberName,
      item.email,
      item.mobileNumber,
      item.paymentStatus
    ]);
    autoTable(doc, { head: headers, body: rows });
    doc.save('user_member_data.pdf');
  };

  return (
    <CCard className="user-counts-card">
      <div className="user-counts-header">
        <h5 className="user-counts-title">� My Created Users</h5>
      </div>
      <CCardBody className="user-counts-body">
        <div className="user-counts-controls">
          <CInputGroup className="search-group">
            <CInputGroupText style={{ background: 'rgba(13, 180, 185, 0.12)',
border: '1px solid rgba(13, 180, 185, 0.45)',
color: 'rgba(2, 107, 142, 1)'}}>🔍</CInputGroupText>
            <CFormInput
              placeholder="Search by name, email or mobile"
              value={search}
              onChange={(e) => {
                const value = e.target.value;
                setSearch(value);
                fetchData(value, true);
              }}
              style={{ border: '1px solid rgba(13, 180, 185, 0.45)' }}
            />
          </CInputGroup>

          {userRole === 'admin' && (
            <>
              <CButton 
                color="info" 
                onClick={() => {
                  setShowAll(true);
                  fetchData(search, true);
                }}
                style={{ background: '#f9b42d', borderColor: '#f9b42d', color: '#78350f' }}
              >
                View All Members
              </CButton>
              <CButton 
                color="success" 
                onClick={exportToExcel}
                style={{ background: '#f59e0b', borderColor: '#f59e0b', color: '#78350f' }}
              >
                Export to Excel
              </CButton>
              <CButton 
                color="danger" 
                onClick={exportToPDF}
                style={{ background: '#dc2626', borderColor: '#dc2626' }}
              >
                Export to PDF
              </CButton>
            </>
          )}
          {userRole === 'member' && (
            <>
              <CButton 
                color="success" 
                onClick={exportToExcel}
                style={{ background: '#f59e0b', borderColor: '#f59e0b', color: '#78350f' }}
              >
                Export to Excel
              </CButton>
              <CButton 
                color="danger" 
                onClick={exportToPDF}
                style={{ background: '#dc2626', borderColor: '#dc2626' }}
              >
                Export to PDF
              </CButton>
            </>
          )}
        </div>

        {loading ? (
          <div className="user-counts-spinner">
            <CSpinner color="warning" />
            <p style={{ marginTop: '12px', color: '#f9b42d', fontWeight: '600' }}>Loading...</p>
          </div>
        ) : error ? (
          <CAlert color="danger" className="mb-0">{error}</CAlert>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <CTable responsive className="user-counts-table mb-0">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>#</CTableHeaderCell>
                  <CTableHeaderCell>Member ID</CTableHeaderCell>
                  <CTableHeaderCell>User Name</CTableHeaderCell>
                  <CTableHeaderCell>Mobile Number</CTableHeaderCell>
                  <CTableHeaderCell>Email</CTableHeaderCell>
                  <CTableHeaderCell>City</CTableHeaderCell>
                  <CTableHeaderCell>State</CTableHeaderCell>
                  <CTableHeaderCell>Address</CTableHeaderCell>
                  <CTableHeaderCell>Status</CTableHeaderCell>
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {matchedData && matchedData.length > 0 ? (
                  matchedData.map((item, index) => (
                    <CTableRow key={index}>
                      <CTableDataCell>{index + 1}</CTableDataCell>
                      <CTableDataCell>{item.member_id || item.memberId || item.aarogyadootIdNumber || '-'}</CTableDataCell>
                      <CTableDataCell>{item.userName || item.firstName || '-'}</CTableDataCell>
                      <CTableDataCell>{item.mobileNumber || item.usermbno || item.phone || '-'}</CTableDataCell>
                      <CTableDataCell>{item.email || '-'}</CTableDataCell>
                      <CTableDataCell>{item.city || '-'}</CTableDataCell>
                      <CTableDataCell>{item.state || '-'}</CTableDataCell>
                      <CTableDataCell>{item.address || item.addressLine1 || '-'}</CTableDataCell>
                      <CTableDataCell>
                        <CBadge 
                          color={item.status === 'active' ? 'success' : 'danger'}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '999px',
                            fontWeight: '600',
                            fontSize: '0.85rem',
                            display: 'inline-block'
                          }}
                        >
                          {item.status || 'N/A'}
                        </CBadge>
                      </CTableDataCell>
                    </CTableRow>
                  ))
                ) : (
                  <CTableRow>
                    <CTableDataCell colSpan="9" className="text-center" style={{ padding: '30px', color: '#95a5a6' }}>
                      <p style={{ margin: 0, fontSize: '1rem' }}>📭 No users created yet</p>
                    </CTableDataCell>
                  </CTableRow>
                )}
              </CTableBody>
            </CTable>
          </div>
        )}
      </CCardBody>
    </CCard>
  );
};

export default UserCounts;

import React, { useRef, useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import aarogyadootLogo from '../../assets/images/logo.png';

const userCardStyles = `
  /* Visiting Card Container */
  .visiting-card-container {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 40px 20px;
    background: linear-gradient(135deg, #f0f4f8 0%, #f9fafb 100%);
    min-height: 80vh;
  }

  .visiting-card-wrapper {
    width: 100%;
    max-width: 450px;
  }

  /* Main Visiting Card */
  .visiting-card {
    width: 100%;
    aspect-ratio: 1.8 / 1;
    border-radius: 12px;
    background: #ffffff;
    box-shadow: 
      0 20px 60px rgba(102, 126, 234, 0.25),
      0 0 30px rgba(118, 75, 162, 0.15);
    display: grid;
    grid-template-columns: 1fr 1.5fr;
    overflow: hidden;
    position: relative;
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    page-break-after: avoid;
  }

  /* Left Side - Accent Bar */
  .card-left-accent {
    background: linear-gradient(
      180deg,
      #667eea 0%,
      #764ba2 100%
    );
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20px;
    position: relative;
    overflow: hidden;
  }

  .card-left-accent::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 150px;
    height: 150px;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.15) 0%, transparent 70%);
    border-radius: 50%;
  }

  .card-left-accent::after {
    content: '';
    position: absolute;
    bottom: -40%;
    left: -30%;
    width: 120px;
    height: 120px;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.1) 0%, transparent 70%);
    border-radius: 50%;
  }

  .card-avatar-visiting {
    width: 70px;
    height: 70px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 2rem;
    font-weight: 800;
    color: white;
    border: 3px solid rgba(255, 255, 255, 0.5);
    margin-bottom: 12px;
    box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
    position: relative;
    z-index: 1;
  }

  .card-status-badge {
    background: rgba(255, 255, 255, 0.95);
    color: #667eea;
    padding: 4px 12px;
    border-radius: 20px;
    font-size: 0.7rem;
    font-weight: 700;
    text-transform: uppercase;
    position: relative;
    z-index: 1;
    border: 2px solid #667eea;
  }

  .card-status-badge.active {
    background: #d4edda;
    color: #155724;
    border-color: #155724;
  }

  .card-status-badge.inactive {
    background: #f8d7da;
    color: #721c24;
    border-color: #721c24;
  }

  /* Right Side - Details */
  .card-right-details {
    padding: 18px 20px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
  }

  .card-header-section {
    margin-bottom: 10px;
  }

  .company-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .company-logo {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }

  .company-name {
    font-size: 0.75rem;
    font-weight: 800;
    color: #667eea;
    letter-spacing: 1.2px;
    text-transform: uppercase;
    margin: 0;
  }

  .card-member-name {
    font-size: 1.15rem;
    font-weight: 800;
    color: #0f172a;
    line-height: 1.2;
    margin-bottom: 2px;
  }

  .card-member-id-visiting {
    font-size: 0.75rem;
    color: #764ba2;
    font-weight: 600;
    letter-spacing: 0.3px;
  }

  /* Card Details Grid */
  .card-details-grid {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 8px;
  }

  .card-detail-row {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    font-size: 0.75rem;
    line-height: 1.4;
  }

  .card-detail-label {
    color: #667eea;
    font-weight: 700;
    min-width: 45px;
    text-transform: uppercase;
  }

  .card-detail-value {
    color: #475569;
    font-weight: 500;
    flex: 1;
    word-break: break-word;
  }

  /* Footer */
  .card-footer-section {
    border-top: 1px solid #e2e8f0;
    padding-top: 8px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 0.65rem;
    color: #64748b;
  }

  .card-organization {
    font-weight: 600;
    color: #667eea;
  }

  .card-joined-date {
    text-align: right;
    font-weight: 500;
  }

  /* Decorative Element */
  .card-accent-dot {
    position: absolute;
    width: 8px;
    height: 8px;
    background: rgba(13, 180, 185, 0.3);
    border-radius: 50%;
  }

  .card-accent-dot.top-right {
    top: 12px;
    right: 12px;
  }

  /* Download Section */
  .card-download-section {
    display: flex;
    gap: 12px;
    justify-content: center;
    margin-top: 30px;
    flex-wrap: wrap;
  }

  .btn-download-visiting {
    background: linear-gradient(135deg, #667eea, #764ba2);
    color: white;
    border: none;
    padding: 12px 28px;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 8px;
    box-shadow: 0 8px 20px rgba(102, 126, 234, 0.3);
  }

  .btn-download-visiting:hover {
    transform: translateY(-2px);
    box-shadow: 0 12px 28px rgba(102, 126, 234, 0.4);
  }

  .btn-download-visiting:active {
    transform: translateY(0);
  }

  .btn-print-visiting {
    background: #f1f5f9;
    color: #0f172a;
    border: 2px solid #667eea;
    padding: 12px 28px;
    border-radius: 8px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .btn-print-visiting:hover {
    background: #e2e8f0;
    border-color: #667eea;
    color: #667eea;
  }

  /* Print Styles */
  @media print {
    .visiting-card-container {
      padding: 0;
      background: white;
      min-height: auto;
    }

    .visiting-card-wrapper {
      max-width: 100%;
    }

    .visiting-card {
      margin: 0;
      box-shadow: none;
      page-break-after: avoid;
    }

    .card-download-section {
      display: none;
    }
  }

  /* Responsive */
  @media (max-width: 768px) {
    .visiting-card-container {
      padding: 20px 10px;
      min-height: auto;
    }

    .visiting-card-wrapper {
      max-width: 100%;
    }

    .visiting-card {
      aspect-ratio: 1.6 / 1;
      border-radius: 10px;
    }

    .card-left-accent {
      padding: 16px;
    }

    .card-avatar-visiting {
      width: 60px;
      height: 60px;
      font-size: 1.8rem;
    }

    .card-right-details {
      padding: 14px 16px;
    }

    .company-name {
      font-size: 0.8rem;
    }

    .card-member-name {
      font-size: 1rem;
    }

    .card-detail-row {
      font-size: 0.7rem;
    }

    .card-download-section {
      flex-direction: column;
      margin-top: 20px;
    }

    .btn-download-visiting,
    .btn-print-visiting {
      width: 100%;
      justify-content: center;
    }
  }

  @media (max-width: 576px) {
    .visiting-card {
      aspect-ratio: 1.5 / 1;
      grid-template-columns: 0.8fr 1.2fr;
    }

    .card-left-accent {
      padding: 12px;
    }

    .card-avatar-visiting {
      width: 50px;
      height: 50px;
      font-size: 1.5rem;
    }

    .card-right-details {
      padding: 12px 14px;
    }

    .company-name {
      font-size: 0.75rem;
      margin-bottom: 4px;
    }

    .card-member-name {
      font-size: 0.95rem;
      margin-bottom: 2px;
    }

    .card-member-id-visiting {
      font-size: 0.7rem;
    }

    .card-detail-row {
      font-size: 0.65rem;
      gap: 6px;
    }

    .card-detail-label {
      min-width: 35px;
    }

    .card-footer-section {
      font-size: 0.6rem;
      padding-top: 6px;
    }
  }
`;

if (typeof document !== 'undefined') {
  const s = document.createElement('style');
  s.textContent = userCardStyles;
  document.head.appendChild(s);
}

export default function UserCard({ user = {}, userInfo = {} }) {
  const cardRef = useRef(null);
  const fileInputRef = useRef(null);
  const [profileImage, setProfileImage] = useState(null);

  // Check if user is active
  const isActive = true;

  // Load profile image from session storage on mount
  useEffect(() => {
    const savedImage = sessionStorage.getItem('userProfileImage');
    if (savedImage) {
      setProfileImage(savedImage);
    }
  }, []);



  // Debug log
  console.log('🎫 UserCard rendered with user:', { firstName: user.firstName, lastName: user.lastName, userAutoId: user.userAutoId });

  // Handle profile image upload
  const handleProfileImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const imageData = event.target.result;
        setProfileImage(imageData);
        // Save to session storage (will be cleared on page reload)
        sessionStorage.setItem('userProfileImage', imageData);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove profile image
  const removeProfileImage = () => {
    setProfileImage(null);
    sessionStorage.removeItem('userProfileImage');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Get user service period (joined date to expiry date)
  const getUserServicePeriod = () => {
    let dateField = user.added_at || user.createdAt || user.created_at;
    if (dateField) {
      const joinedDate = new Date(dateField);
      const expiryDate = new Date(dateField);
      expiryDate.setFullYear(expiryDate.getFullYear() + 1);
      
      const joinedDay = String(joinedDate.getDate()).padStart(2, '0');
      const joinedMonth = String(joinedDate.getMonth() + 1).padStart(2, '0');
      const joinedYear = joinedDate.getFullYear();
      
      const expiryDay = String(expiryDate.getDate()).padStart(2, '0');
      const expiryMonth = String(expiryDate.getMonth() + 1).padStart(2, '0');
      const expiryYear = expiryDate.getFullYear();
      
      return `${joinedDay}-${joinedMonth} ${joinedYear} to ${expiryDay}-${expiryMonth} ${expiryYear}`;
    }
    return 'N/A';
  };

  const downloadAsImage = async () => {
    if (!cardRef.current) return;

    try {
      if (typeof html2canvas !== 'function') {
        alert('Image download requires html2canvas library. Please refresh the page.');
        return;
      }
      const canvas = await html2canvas(cardRef.current, {
        scale: 3,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      const link = document.createElement('a');
      link.href = canvas.toDataURL('image/png');
      link.download = `${user.firstName || 'User'}-Card.png`;
      link.click();
    } catch (error) {
      console.error('Error downloading image:', error);
      alert('Error downloading card image. Please try again.');
    }
  };

  const downloadAsPDF = async () => {
    if (!cardRef.current) return;

    try {
      if (typeof html2canvas !== 'function' || typeof jsPDF !== 'function') {
        alert('PDF download requires html2canvas and jsPDF libraries. Please refresh the page.');
        return;
      }
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: [90, 50]
      });

      const imgWidth = 90;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${user.firstName || 'User'}-AarogyadootCard.pdf`);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error downloading PDF. Please try again.');
    }
  };

  const printCard = () => {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(cardRef.current.outerHTML);
    printWindow.document.head.innerHTML += `<style>${userCardStyles}</style>`;
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  return (
    <div className="visiting-card-container">
      <div className="visiting-card-wrapper">
        <div className="visiting-card" ref={cardRef}>
          {/* Left Side - Accent Bar */}
          <div className="card-left-accent">
            <div className="card-avatar-visiting">
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: '50%',
                    objectFit: 'cover'
                  }}
                />
              ) : (
                (user.firstName || 'U').charAt(0).toUpperCase()
              )}
            </div>
            <div className={`card-status-badge ${isActive ? 'active' : 'inactive'}`}>
              {isActive ? '✓ Active' : '⊗ Inactive'}
            </div>
          </div>

          {/* Right Side - Details */}
          <div className="card-right-details">
            {/* Header Section */}
            <div className="card-header-section">
              <div className="company-header">
                <img src={aarogyadootLogo} alt="Aarogyadoot" className="company-logo" />
                <div className="company-name">Aarogyadoot</div>
              </div>
              <div className="card-member-name">
                {user.firstName || 'User'} {user.lastName || ''}
              </div>
             <div className="card-member-id-visiting">
  User ID: {user?.aarogyadootCardNumber || user?.aarogyadootUserId || 'N/A'}
</div>
            </div>

            {/* Details Grid */}
            <div className="card-details-grid">
              <div className="card-detail-row">
                <span className="card-detail-label">📞</span>
                <span className="card-detail-value">{user.mobileNumber || 'N/A'}</span>
              </div>

              <div className="card-detail-row">
                <span className="card-detail-label">📍</span>
                <span className="card-detail-value">
                  {user.addressLine1 || 'N/A'}
                  {user.taluka ? `, ${user.taluka}` : ''}
                  {user.city ? `, ${user.city}` : ''}
                  {user.state ? `, ${user.state}` : ''}
                </span>
              </div>

              <div className="card-detail-row">
                <span className="card-detail-label">📅</span>
                <span className="card-detail-value">{getUserServicePeriod()}</span>
              </div>
            </div>

            {/* Footer Section */}
            <div className="card-footer-section">
              <span className="card-organization">Aarogyadoot Platform</span>
              <span className="card-joined-date">{new Date().getFullYear()}</span>
            </div>
          </div>

          {/* Decorative Elements */}
          <div className="card-accent-dot top-right"></div>
        </div>

        {/* Download Buttons */}
        <div className="card-download-section">
          {/* Profile Image Upload Section */}
          <div style={{
            width: '100%',
            display: 'flex',
            gap: '12px',
            justifyContent: 'center',
            marginBottom: '16px',
            flexWrap: 'wrap'
          }}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleProfileImageUpload}
              accept="image/*"
              style={{ display: 'none' }}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                padding: '12px 28px',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '0.95rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 8px 20px rgba(16, 185, 129, 0.3)'
              }}
              onMouseEnter={(e) => e.target.style.opacity = '0.9'}
              onMouseLeave={(e) => e.target.style.opacity = '1'}
              title="Upload your profile picture"
            >
              📷 Upload Photo
            </button>
            {profileImage && (
              <button
                onClick={removeProfileImage}
                style={{
                  background: '#f87171',
                  color: 'white',
                  border: 'none',
                  padding: '12px 28px',
                  borderRadius: '8px',
                  fontWeight: '600',
                  fontSize: '0.95rem',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 8px 20px rgba(248, 113, 113, 0.3)'
                }}
                onMouseEnter={(e) => e.target.style.opacity = '0.9'}
                onMouseLeave={(e) => e.target.style.opacity = '1'}
                title="Remove profile picture"
              >
                ❌ Remove
              </button>
            )}
          </div>

          {/* Download Buttons */}
          <button className="btn-download-visiting" onClick={downloadAsImage} title="Download as PNG Image">
            🖼️ Download Image
          </button>
          <button className="btn-download-visiting" onClick={downloadAsPDF} title="Download as PDF">
            📄 Download PDF
          </button>
          <button className="btn-print-visiting" onClick={printCard} title="Print User Card">
            🖨️ Print Card
          </button>
        </div>
      </div>
    </div>
  );
}

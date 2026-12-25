import React, { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import {
  CContainer,
  CDropdown,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CHeader,
  CHeaderNav,
  CHeaderToggler,
  CNavLink,
  CNavItem,
  useColorModes,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilAccountLogout,
  cilArrowThickRight,
  cilContrast,
  cilMenu,
  cilMoon,
  cilSun,
} from '@coreui/icons'
import Cookies from 'js-cookie'
import logo from 'src/assets/images/logo-small.png'

const AppHeader = ({ page }) => {
  const headerRef = useRef()
  const { colorMode, setColorMode } = useColorModes('coreui-free-react-admin-template-theme')

  

  const dispatch = useDispatch()
  const sidebarShow = useSelector((state) => state.sidebarShow)

  useEffect(() => {
    document.addEventListener('scroll', () => {
      headerRef.current &&
        headerRef.current.classList.toggle('shadow-sm', document.documentElement.scrollTop > 0)
    })
    setColorMode('light')
  }, [])

  const handleLogout = () => {
    try {
      localStorage.removeItem('userInfo')
      localStorage.removeItem('authToken')
      sessionStorage.clear()
    } catch (e) {}
    try {
      Cookies.remove('userInfo')
      Cookies.remove('userInfo', { path: '/' })
    } catch (e) {}
    window.location.replace('/login')
  }

  return (
    <CHeader position="sticky" className="mb-2 p-0" ref={headerRef} style={{
      background: 'linear-gradient(135deg, rgba(248, 248, 255, 1) 0%, rgba(240, 248, 255, 1) 100%)',
      boxShadow: '0 8px 32px rgba(248, 248, 255, 0.3)',
      margin: '0 8px 6px 8px',
      borderRadius: '8px',
      overflow: 'visible',
    }}>
      <style>{`
        .dropdown-item {
          background-color: transparent !important;
          color: #1e293b !important;
        }
        .dropdown-item:hover {
          background-color: transparent !important;
          color: #1e293b !important;
        }
        .dropdown-item:focus {
          background-color: transparent !important;
          color: #1e293b !important;
          outline: none;
        }
        .dropdown-item.active {
          background-color: transparent !important;
          color: #1e293b !important;
        }
        .dropdown-item:active {
          background-color: transparent !important;
          color: #1e293b !important;
        }
        
        .theme-dropdown-menu .dropdown-item {
          background-color: #f8fafc !important;
          color: #0f172a !important;
          border: none !important;
          padding: 14px 18px !important;
          font-size: 0.95rem !important;
          transition: all 0.2s ease !important;
          display: flex !important;
          align-items: center !important;
          gap: 10px !important;
          cursor: pointer !important;
        }
        
        .theme-dropdown-menu .dropdown-item:hover {
          background-color: #e0e7ff !important;
          color: #4f46e5 !important;
        }
        
        .theme-dropdown-menu .dropdown-item.active {
          background-color: #4f46e5 !important;
          color: #ffffff !important;
          border-left: 4px solid #4f46e5 !important;
          font-weight: 600 !important;
        }

        .theme-dropdown-menu {
          position: fixed !important;
          z-index: 9999 !important;
        }
        
        /* Mobile Responsive Styles */
        @media (max-width: 768px) {
          .header-container {
            flex-wrap: wrap;
            gap: 6px !important;
            padding: 8px 10px !important;
          }
          
          .logo-section {
            min-width: auto !important;
          }
          
          .logo-section b {
            font-size: 0.95rem !important;
          }
          
          .logo-section img {
            width: 24px !important;
          }
          
          .page-indicator {
            display: none !important;
          }
          
          .nav-controls {
            gap: 6px !important;
            margin-left: auto;
          }
          
          .divider {
            display: none !important;
          }
          
          .logout-btn {
            padding: 5px 8px !important;
            font-size: 0.75rem !important;
          }
          
          .nav-item-small {
            padding: 5px 6px !important;
          }
        }
        
        @media (max-width: 576px) {
          .header-container {
            padding: 6px 8px !important;
            gap: 3px !important;
          }
          
          .logo-section b {
            font-size: 0.8rem !important;
          }
          
          .logo-text {
            display: none;
          }
          
          .nav-controls {
            gap: 3px !important;
          }
        }
      `}</style>
      <CContainer fluid className="header-container" style={{
        padding: '8px 12px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <CHeaderToggler
          onClick={() => dispatch({ type: 'set', sidebarShow: !sidebarShow })}
          style={{
            marginInlineStart: '-14px',
            color: '#000000ff',
            padding: '8px 12px',
            borderRadius: '8px',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)'
          }}
        >
          <CIcon icon={cilMenu} size="lg" />
        </CHeaderToggler>
        <CHeaderNav>
          <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <b style={{ color: '#000000ff', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <img src={logo} width={30} />
              आरोग्य दूत
            </b>
          </li>
        </CHeaderNav>
        <CHeaderNav className="d-none d-md-flex">
          <li>
            <a className="btn" style={{
              background: 'rgba(0, 0, 0, 0.1)',
              border: '1px solid rgba(0, 0, 0)',
              color: '#000000ff',
              marginLeft: '16px',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)'
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)'
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.15)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'
            }}>
              <CIcon icon={cilArrowThickRight} /> {page}
            </a>
          </li>
        </CHeaderNav>
        <CHeaderNav className="ms-auto">

        </CHeaderNav>
        <CHeaderNav>
          <li className="nav-item py-1">
            <div className="vr h-100 mx-2" style={{ backgroundColor: 'rgba(0, 0, 0, 0.15)' }}></div>
          </li>
          <CDropdown variant="nav-item" placement="bottom-end">
            <CDropdownToggle caret={false} style={{
              color: '#000000ff',
              background: 'rgba(255, 255, 255, 1)',
              border: '1px solid rgba(0, 0, 0, 0.3)',
              padding: '9.5px 12px',
              marginTop: '2.9px',
              borderRadius: '8px',
              transition: 'all 0.3s ease',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'scale(1.08)'
              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.05)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)'
              e.currentTarget.style.background = 'rgba(255, 255, 255, 1)'
            }}>
              {colorMode === 'dark' ? (
                <CIcon icon={cilMoon} size="lg" />
              ) : colorMode === 'auto' ? (
                <CIcon icon={cilContrast} size="lg" />
              ) : (
                <CIcon icon={cilSun} size="lg" />
              )}
            </CDropdownToggle>
            <CDropdownMenu className="theme-dropdown-menu" style={{
              backgroundColor: '#f8fafc',
              border: '2px solid #e2e8f0',
              boxShadow: '0 12px 32px rgba(15, 23, 42, 0.15)',
              borderRadius: '10px',
              minWidth: '200px',
              padding: '8px 0',
              marginTop: '8px',
              zIndex: 9999,
            }}>
              <CDropdownItem
                active={colorMode === 'light'}
                as="button"
                type="button"
                onClick={() => setColorMode('light')}
              >
                <CIcon icon={cilSun} size="lg" /> Light Mode
              </CDropdownItem>

              <CDropdownItem
                active={colorMode === 'dark'}
                as="button"
                type="button"
                onClick={() => setColorMode('dark')}
              >
                <CIcon icon={cilMoon} size="lg" /> Dark Mode
              </CDropdownItem>

              <CDropdownItem
                active={colorMode === 'auto'}
                as="button"
                type="button"
                onClick={() => setColorMode('auto')}
              >
                <CIcon icon={cilContrast} size="lg" /> Auto Mode
              </CDropdownItem>
            </CDropdownMenu>
          </CDropdown>
          <li className="nav-item py-1">
            <div className="vr h-100 mx-2" style={{ backgroundColor: 'rgba(0, 0, 0, 0.15)' }}></div>
          </li>
          <li className="nav-item py-1">
            <button className="btn btn-sm" onClick={handleLogout} style={{
              border: '1.5px solid rgba(0, 0, 0, 1)',
              color: '#000000ff',
              transition: 'all 0.3s ease',
              borderRadius: '8px',
              padding: '8px 14px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-3px) scale(1.05)'
              e.target.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.2)'
              e.target.style.background = 'rgba(0, 0, 0, 0.08)'
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0) scale(1)'
              e.target.style.boxShadow = 'none'
              e.target.style.background = 'transparent'
            }}>
              <CIcon icon={cilAccountLogout} /> Logout
            </button>
          </li>
        </CHeaderNav>
      </CContainer>
    </CHeader>
  )
}

export default AppHeader

import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import Cookies from 'js-cookie'

import {
  CCloseButton,
  CSidebar,
  CSidebarBrand,
  CSidebarHeader,
  CSidebarFooter,
  CButton,
} from '@coreui/react'

import { AppSidebarNav } from './AppSidebarNav'
import CIcon from '@coreui/icons-react'
import { cilAccountLogout } from '@coreui/icons'

import logo from 'src/assets/images/logo.png'

const AppSidebar = ({ navigation, onLogout }) => {
  const dispatch = useDispatch()
  const unfoldable = useSelector((state) => state.sidebarUnfoldable)
  const sidebarShow = useSelector((state) => state.sidebarShow)

  const handleLogout = () => {
    // Clear local session
    try {
      localStorage.removeItem('userInfo')
      localStorage.removeItem('authToken')
      sessionStorage.clear()
      localStorage.clear()
    } catch (e) {
      console.error('Error clearing localStorage:', e)
    }
    
    // Clear cookies
    try {
      Cookies.remove('userInfo')
      Cookies.remove('userInfo', { path: '/' })
    } catch (e) {
      console.error('Error clearing cookies:', e)
    }
    
    // Full page reload so App.js re-evaluates routing
    window.location.replace('/login')
  }

  return (
    <CSidebar
      className="border-end d-flex flex-column"
      // colorScheme="dark"
      position="fixed"
      unfoldable={unfoldable}
      visible={sidebarShow}
      onVisibleChange={(visible) => {
        dispatch({ type: 'set', sidebarShow: visible })
      }}
    >
      <CSidebarHeader className="border-bottom customSidebar">
        <CSidebarBrand to="/">
          <img width={150} src={logo} className='sidebar-brand-full' />
        </CSidebarBrand>
        <CCloseButton
          className="d-lg-none"
          // dark
          onClick={() => dispatch({ type: 'set', sidebarShow: false })}
        />
      </CSidebarHeader>
      <AppSidebarNav items={navigation} />
      
      {onLogout && (
        <CSidebarFooter className="border-top p-3 mt-auto">
          <CButton
            onClick={handleLogout}
            color="danger"
            className="w-100 d-flex align-items-center justify-content-center gap-2"
            style={{
              fontWeight: '500',
              fontSize: '14px'
            }}
          >
            <CIcon icon={cilAccountLogout} />
            Logout
          </CButton>
        </CSidebarFooter>
      )}
    </CSidebar>
  )
}

export default React.memo(AppSidebar)

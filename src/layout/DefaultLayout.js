import React from 'react'
import { AppContent, AppFooter, AppHeader, AppSidebar } from '../components'
import navigation from '../_nav'
const DefaultLayout = () => {

  return (
    <div>
      <AppSidebar navigation={navigation} />
      <div className="wrapper d-flex flex-column min-vh-100">
        <AppHeader />
        <div className="body flex-grow-1">
          <AppContent />
        </div>
        <AppFooter />
      </div>
    </div>
  )
}

export default DefaultLayout

import React, { Suspense } from 'react'
import { CSpinner } from '@coreui/react'
import { getMemberDashboardView, isMemberProfileTabRoute } from '../../utils/memberDashboardView'

const MemberDashboard = React.lazy(() => import('./MemberDashboard'))
const TCDashboard = React.lazy(() => import('./TC aarogyadoot'))
const DCDashboard = React.lazy(() => import('./DC aarogyadoot'))
const AMDashboard = React.lazy(() => import('./AM aarogyadoot'))

const fallback = (
  <div className="pt-3 text-center">
    <CSpinner color="primary" variant="grow" />
  </div>
)

const getSafeUserInfo = () => {
  try {
    return JSON.parse(localStorage.getItem('userInfo') || '{}')
  } catch {
    return {}
  }
}

export default function MemberDashboardRoute() {
  const userInfo = getSafeUserInfo()
  if (typeof window !== 'undefined' && isMemberProfileTabRoute(window.location.search)) {
    return (
      <Suspense fallback={fallback}>
        <MemberDashboard />
      </Suspense>
    )
  }

  const view = getMemberDashboardView(userInfo)

  let body
  switch (view) {
    case 'tc':
      body = <TCDashboard />
      break
    case 'dc':
      body = <DCDashboard />
      break
    case 'am':
      body = <AMDashboard />
      break
    default:
      body = <MemberDashboard />
  }

  return <Suspense fallback={fallback}>{body}</Suspense>
}


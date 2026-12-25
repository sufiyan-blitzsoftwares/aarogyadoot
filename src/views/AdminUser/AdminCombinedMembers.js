import React, { useState } from 'react'
import AdminManageMembers from './AdminManageMembers'
import AdminViewMembers from './AdminViewMembers'

const AdminCombinedMembers = () => {
  const [selectedMemberId, setSelectedMemberId] = useState(null)

  return (
    <>
      {!selectedMemberId ? (
        <AdminManageMembers onView={(id) => setSelectedMemberId(id)} />
      ) : (
        <AdminViewMembers viewedFromManage={true} selectedId={selectedMemberId} onBack={() => setSelectedMemberId(null)} />
      )}
    </>
  )
}

export default AdminCombinedMembers

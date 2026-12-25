export const getRedirectPath = (role) => {
  const roleRoutes = {
    user: '/dashboard/user',
    admin: '/dashboard/admin',
    doctor: '/dashboard/doctor',
    hospital: '/dashboard/hospital',
  }
  return roleRoutes[role] || '/dashboard/user'
}

/** Query tab values that open the profile shell (View / Edit / Card / Downloads). */
export const MEMBER_PROFILE_TAB_KEYS = ['view', 'edit', 'card', 'docs']

/**
 * True when URL should show MemberDashboard (profile tabs) even for TC/DC/AM.
 * @param {string} search - window.location.search e.g. "?tab=edit"
 */
export function isMemberProfileTabRoute(search) {
  try {
    const tab = new URLSearchParams(search || '').get('tab')
    return Boolean(tab && MEMBER_PROFILE_TAB_KEYS.includes(tab))
  } catch {
    return false
  }
}

/**
 * Single entry: which full-page experience to show on /member-dashboard.
 * @param {object} userInfo - parsed localStorage userInfo
 * @returns {'tc' | 'dc' | 'am' | 'profile'}
 */
export function getMemberDashboardView(userInfo) {
  const raw = String(userInfo?.extraDetails?.designation || '')
    .toLowerCase()
    .trim()
  if (!raw) return 'profile'
  if (raw === 'tc') return 'tc'
  if (raw === 'dc') return 'dc'
  if (raw === 'am') return 'am'
  if (raw.includes('taluka') || raw.includes('team coordinator')) return 'tc'
  if (raw.includes('district coordinator')) return 'dc'
  if (raw.includes('area manager')) return 'am'
  return 'profile'
}


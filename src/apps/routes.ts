export const projectDefaultPaths: Record<string, string> = {
  kreeproxy: '/',
  kreepai: '/home',
  marketing: '/',
  openstock: '/dashboard',
}

export function childPathFromRoute(project: string, fullPath: string) {
  const prefix = `/${project}`
  const suffix = fullPath.slice(prefix.length)
  if (!fullPath.startsWith(prefix) || (suffix && !/^[/?#]/.test(suffix))) {
    throw new Error('Route does not belong to this project')
  }
  return suffix.startsWith('/') ? suffix : `${projectDefaultPaths[project] ?? '/'}${suffix}`
}
export function pageKeyFromRoute(project: string, fullPath: string) {
  return childPathFromRoute(project, fullPath).split(/[?#]/, 1)[0].replace(/^\//, '')
}
export function hostPathFromChild(project: string, path: string) {
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Expected an application-relative route')
  return `/${project}${path}`
}
const projectSegment = 'kreeproxy|kreepai|marketing|authentik|openstock'
const knownProjectPrefix = new RegExp(`^/(?:${projectSegment})(?=[/?#]|$)`, 'i')
export const projectRoutePattern = `/:project(${projectSegment})/:pathMatch(.*)*`

/** Normalize only a known project prefix, leaving the original child URL intact. */
export function canonicalProjectPath(fullPath: string): string {
  return fullPath.replace(knownProjectPrefix, prefix => prefix.toLowerCase())
}

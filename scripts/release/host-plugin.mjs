import { validateReleaseId } from './lib.mjs'

export function releaseHostPlugin(releaseId) {
  if (releaseId) validateReleaseId(releaseId)
  return {
    name: 'console-release-bootstrap', apply: 'build',
    transformIndexHtml() {
      return releaseId ? [{ tag: 'script', attrs: { src: `/releases/${releaseId}/runtime-config.js` }, injectTo: 'head-prepend' }] : []
    },
  }
}

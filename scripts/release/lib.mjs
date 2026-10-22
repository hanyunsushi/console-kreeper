import { createHash, randomUUID } from 'node:crypto'
import { cp, mkdir, readdir, readFile, writeFile, lstat, readlink, rename, rm, symlink, chmod } from 'node:fs/promises'
import path from 'node:path'

export function validateReleaseId(id) {
  if (typeof id !== 'string' || !/^[a-z0-9][a-z0-9._-]{0,63}$/.test(id)) throw new Error('Invalid release id')
  return id
}
export const sha256 = data => createHash('sha256').update(data).digest('hex')
export function remotePaths(id, includeMarketing = false, includeAuthentik = false, includeOpenstock = false) {
  validateReleaseId(id)
  return Object.fromEntries([['kreeproxy', 'kreeproxy-microfrontend.js', 'qingzhou-frontend.css'], ['kreepai', 'kreepai-microfrontend.js', 'style.css'], ...(includeMarketing ? [['marketing', 'marketing-microfrontend.js', 'marketing.css']] : []), ...(includeAuthentik ? [['authentik', 'authentik-microfrontend.js', 'authentik.css']] : []), ...(includeOpenstock ? [['openstock', 'openstock-microfrontend.js', 'openstock.css']] : [])].map(([key, entry, css]) => {
    const base = `/releases/${id}/apps/${key}/microfrontend/`
    return [key, { entry: base + entry, stylesheet: base + css }]
  }))
}
export function runtimeScript(id, includeMarketing = false, includeAuthentik = false, includeOpenstock = false) {
  return `window.__CONSOLE_RELEASE_ID__=${JSON.stringify(id)};window.__CONSOLE_MICROFRONTENDS__=${JSON.stringify(remotePaths(id, includeMarketing, includeAuthentik, includeOpenstock))};\n`
}
async function publicPermissions(root) {
  await chmod(root, 0o755)
  for (const name of await readdir(root)) {
    const file = path.join(root, name), info = await lstat(file)
    if (info.isDirectory()) await publicPermissions(file)
    else if (info.isFile()) await chmod(file, 0o644)
    else throw new Error('Release permissions require regular files/directories')
  }
}
async function exists(file) {
  try { return await lstat(file) } catch (error) { if (error.code === 'ENOENT') return null; throw error }
}
async function inventory(root, directory = '') {
  const files = {}
  for (const name of (await readdir(path.join(root, directory))).sort()) {
    const relative = directory ? `${directory}/${name}` : name
    const info = await lstat(path.join(root, relative))
    if (info.isSymbolicLink()) throw new Error(`Release cannot contain symlinks: ${relative}`)
    if (info.isDirectory()) Object.assign(files, await inventory(root, relative))
    else if (relative !== 'manifest.json') {
      if (!info.isFile() || /(^|\/)(\.env(?:\..*)?|\.DS_Store|\._.*|.*\.(?:db|sqlite|sqlite3|pem|key))$/i.test(relative)) throw new Error(`Unexpected release file: ${relative}`)
      if (!/^(host\/|apps\/(kreeproxy|kreepai|marketing|authentik|openstock)\/microfrontend\/|runtime-config\.js$|version\.json$)/.test(relative)) throw new Error(`Unexpected release path: ${relative}`)
      files[relative] = { size: info.size, sha256: sha256(await readFile(path.join(root, relative))) }
    }
  }
  return files
}
export async function sealRelease(root, id, sources = {}) {
  validateReleaseId(id)
  const includeMarketing = Boolean(sources.marketing)
  const includeAuthentik = Boolean(sources.authentik)
  const includeOpenstock = Boolean(sources.openstock)
  await writeFile(path.join(root, 'runtime-config.js'), runtimeScript(id, includeMarketing, includeAuthentik, includeOpenstock))
  const version = { schema: 1, releaseId: id, createdAt: new Date().toISOString(), sources }
  await writeFile(path.join(root, 'version.json'), JSON.stringify(version, null, 2) + '\n')
  const manifest = { ...version, remotes: remotePaths(id, includeMarketing, includeAuthentik, includeOpenstock), files: await inventory(root) }
  await writeFile(path.join(root, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' })
  await verifyRelease(root)
  await publicPermissions(root)
  return manifest
}
export async function verifyRelease(root) {
  const manifest = JSON.parse(await readFile(path.join(root, 'manifest.json'), 'utf8'))
  validateReleaseId(manifest.releaseId)
  const includeMarketing = Boolean(manifest.sources?.marketing)
  const includeAuthentik = Boolean(manifest.sources?.authentik)
  const includeOpenstock = Boolean(manifest.sources?.openstock)
  if (manifest.schema !== 1 || JSON.stringify(manifest.remotes) !== JSON.stringify(remotePaths(manifest.releaseId, includeMarketing, includeAuthentik, includeOpenstock))) throw new Error('Release manifest contract mismatch')
  const actual = await inventory(root)
  const paths = Object.keys(actual).sort(), expected = Object.keys(manifest.files).sort()
  if (JSON.stringify(paths) !== JSON.stringify(expected)) throw new Error('Release file list mismatch')
  for (const file of paths) {
    if (actual[file].sha256 !== manifest.files[file].sha256 || actual[file].size !== manifest.files[file].size) throw new Error(`Release integrity mismatch: ${file}`)
  }
  const required = ['host/index.html', 'runtime-config.js', 'version.json', ...Object.values(manifest.remotes).flatMap(remote => Object.values(remote).map(url => url.slice(`/releases/${manifest.releaseId}/`.length)))]
  if (required.some(file => !actual[file])) throw new Error('Required release artifact is missing')
  if (await readFile(path.join(root, 'runtime-config.js'), 'utf8') !== runtimeScript(manifest.releaseId, includeMarketing, includeAuthentik, includeOpenstock)) throw new Error('Runtime configuration version mismatch')
  const html = await readFile(path.join(root, 'host/index.html'), 'utf8')
  if (!html.includes(`/releases/${manifest.releaseId}/runtime-config.js`) || !html.includes(`/releases/${manifest.releaseId}/host/`)) throw new Error('Host HTML must pin the release bootstrap and assets')
  // 品牌标识：校验实际声明的图标，不把已替换的占位 SVG 固定成所有发布的依赖。
  const hostBase = `/releases/${manifest.releaseId}/host/`
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = tag.match(/\brel=["']([^"']+)["']/i)?.[1].split(/\s+/)
    if (!rel?.some(value => ['icon', 'apple-touch-icon', 'manifest'].includes(value))) continue
    const href = tag.match(/\bhref=["']([^"']+)["']/i)?.[1]
    const url = new URL(href || '', 'https://release.invalid')
    if (url.origin !== 'https://release.invalid' || !url.pathname.startsWith(hostBase) || !actual[`host/${url.pathname.slice(hostBase.length)}`]) throw new Error('Host icon or manifest must exist in the selected release')
  }
  const version = JSON.parse(await readFile(path.join(root, 'version.json'), 'utf8'))
  if (version.releaseId !== manifest.releaseId) throw new Error('Version endpoint mismatch')
  return manifest
}
async function deploymentDirectory(root) {
  await mkdir(root, { recursive: true })
  const releases = path.join(root, 'releases')
  const info = await exists(releases)
  if (info && (!info.isDirectory() || info.isSymbolicLink())) throw new Error('Deployment releases must be a real directory')
  await mkdir(releases, { recursive: true })
  return releases
}
export async function installRelease(source, root) {
  const manifest = await verifyRelease(source)
  const releases = await deploymentDirectory(root)
  const destination = path.join(releases, manifest.releaseId)
  if (await exists(destination)) {
    await verifyRelease(destination)
    if (await readFile(path.join(destination, 'manifest.json'), 'utf8') !== await readFile(path.join(source, 'manifest.json'), 'utf8')) throw new Error('Release id already exists with different contents')
    await publicPermissions(destination)
    return manifest
  }
  const temporary = path.join(releases, `.incoming-${randomUUID()}`)
  try {
    await cp(source, temporary, { recursive: true, errorOnExist: true, force: false })
    await verifyRelease(temporary)
    await publicPermissions(temporary)
    await rename(temporary, destination)
  } finally { await rm(temporary, { recursive: true, force: true }) }
  return manifest
}
async function pointerId(root, name) {
  const file = path.join(root, name), info = await exists(file)
  if (!info) return null
  if (!info.isSymbolicLink()) throw new Error(`Refusing to replace a real ${name} file/directory`)
  const target = await readlink(file)
  if (!/^releases\/[a-z0-9][a-z0-9._-]{0,63}$/.test(target)) throw new Error(`Invalid ${name} release pointer`)
  return target.slice('releases/'.length)
}
async function point(root, name, id) {
  const temporary = path.join(root, `.${name}-${randomUUID()}`)
  try { await symlink(`releases/${id}`, temporary); await rename(temporary, path.join(root, name)) }
  finally { await rm(temporary, { force: true }) }
}
export async function releaseStatus(root) {
  return { current: await pointerId(root, 'current'), previous: await pointerId(root, 'previous') }
}
export async function activateRelease(root, id) {
  validateReleaseId(id)
  const releases = await deploymentDirectory(root)
  const candidate = path.join(releases, id), info = await lstat(candidate)
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Release candidate must be a real directory')
  const manifest = await verifyRelease(candidate)
  if (manifest.releaseId !== id) throw new Error('Candidate release id mismatch')
  const state = await releaseStatus(root)
  if (state.current === id) return state
  if (state.current) await point(root, 'previous', state.current)
  await point(root, 'current', id)
  return releaseStatus(root)
}
export async function rollbackRelease(root) {
  const { previous } = await releaseStatus(root)
  if (!previous) throw new Error('No previous release to restore')
  return activateRelease(root, previous)
}

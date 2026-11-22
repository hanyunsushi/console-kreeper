import { createHash, randomUUID } from 'node:crypto'
import { cp, mkdir, readdir, readFile, writeFile, lstat, readlink, realpath, rename, rm, rmdir, symlink, chmod } from 'node:fs/promises'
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
function checkHostEntrypoint(html, id, files) {
  const hostBase = `/releases/${id}/host/`
  const bootstrap = `/releases/${id}/runtime-config.js`
  const attr = (tag, name) => tag.match(new RegExp(`\\s${name}\\s*=\\s*["']([^"']+)["']`, 'i'))?.[1]
  const check = (url, label) => {
    if (!url?.startsWith(hostBase) || /[?#%\\]/.test(url) ||
        new URL(url, 'https://release.invalid').pathname !== url ||
        !Object.hasOwn(files, `host/${url.slice(hostBase.length)}`)) {
      throw new Error(`Host ${label} must exist in the selected release`)
    }
  }
  let bootstrapped = false, entry = false
  for (const [tag] of html.replace(/<!--[^]*?-->/g, '').matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    if (/^<script/i.test(tag)) {
      const src = attr(tag, 'src')
      if (src === bootstrap && !/\s(?:async|defer|type)\b/i.test(tag)) { bootstrapped = true; continue }
      if (attr(tag, 'type') === 'module') {
        if (!bootstrapped) throw new Error('Host HTML must pin the release bootstrap before its module entry')
        check(src, 'module entry')
        entry = true
      } else if (src) check(src, 'script')
    } else {
      const rel = attr(tag, 'rel')?.toLowerCase().split(/\s+/) ?? []
      if (rel.some(value => ['icon', 'apple-touch-icon', 'manifest'].includes(value))) check(attr(tag, 'href'), 'icon or manifest')
      if (rel.some(value => ['stylesheet', 'preload', 'modulepreload'].includes(value))) check(attr(tag, 'href'), 'linked asset')
    }
  }
  if (!entry) throw new Error('Host HTML must declare a versioned module entry')
}

async function checkHostAssetGraph(root, files) {
  // Legacy rollbacks predate Vite's graph. Keep validating their HTML and explicit URLs.
  const graphFile = 'host/console-assets.json'
  if (!files[graphFile]) return
  const graph = JSON.parse(await readFile(path.join(root, graphFile), 'utf8'))
  if (!graph['index.html']?.isEntry) throw new Error('Host asset graph must include the HTML entry')
  for (const chunk of Object.values(graph)) {
    for (const name of [chunk.file, ...(chunk.assets ?? []), ...(chunk.css ?? [])]) {
      if (!Object.hasOwn(files, `host/${name}`)) throw new Error(`Host asset graph file is missing: ${name}`)
    }
    for (const key of [...(chunk.imports ?? []), ...(chunk.dynamicImports ?? [])]) {
      if (!Object.hasOwn(graph, key)) throw new Error(`Host asset graph import is missing: ${key}`)
    }
  }
}

async function checkPinnedAssets(root, manifest, files, releases) {
  const canonicalReleases = releases && await realpath(releases)
  const checked = new Set()
  const providers = new Map()
  const references = /\/releases\/([a-z0-9][a-z0-9._-]{0,63})\/((?:host|apps)\/[a-z0-9_@.+/-]+\.(?:m?js|css|woff2?|ttf|otf|svg|png|webp|jpe?g|gif|ico|json|html|wasm))(?=[^a-z0-9_./-]|$)/gi
  for (const name of Object.keys(files)) {
    if (!/\.(?:m?js|css|html)$/i.test(name)) continue
    const source = await readFile(path.join(root, name), 'utf8')
    for (const [url, id, relative] of source.matchAll(references)) {
      if (checked.has(url)) continue
      checked.add(url)
      if (id === manifest.releaseId) {
        if (!Object.hasOwn(files, relative)) throw new Error(`Pinned release asset is missing: ${url}`)
      } else if (canonicalReleases) {
        const file = await realpath(path.join(canonicalReleases, id, relative))
          .catch(() => { throw new Error(`Pinned prior release asset is missing: ${url}`) })
        if (!file.startsWith(canonicalReleases + path.sep) || !(await lstat(file)).isFile()) {
          throw new Error(`Pinned prior release asset is outside the release store: ${url}`)
        }
        const [owner, ...parts] = path.relative(canonicalReleases, file).split(path.sep)
        validateReleaseId(owner)
        if (!providers.has(owner)) {
          const provider = JSON.parse(await readFile(path.join(canonicalReleases, owner, 'manifest.json'), 'utf8'))
          if (provider.releaseId !== owner) throw new Error(`Invalid pinned release provider: ${owner}`)
          providers.set(owner, provider.files)
        }
        const record = providers.get(owner)[parts.join('/')]
        const content = await readFile(file)
        if (!record || content.length !== record.size || sha256(content) !== record.sha256) {
          throw new Error(`Pinned prior release asset failed integrity: ${url}`)
        }
      }
    }
  }
}

export async function verifyRelease(root, { releases, manifestSha256 } = {}) {
  const manifestBytes = await readFile(path.join(root, 'manifest.json'))
  if (manifestSha256 !== undefined && (!/^[a-f0-9]{64}$/.test(manifestSha256) || sha256(manifestBytes) !== manifestSha256)) {
    throw new Error('Release manifest differs from the independently approved SHA-256')
  }
  const manifest = JSON.parse(manifestBytes.toString('utf8'))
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
  checkHostEntrypoint(html, manifest.releaseId, actual)
  await checkHostAssetGraph(root, actual)
  await checkPinnedAssets(root, manifest, actual, releases)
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
// This directory is also acquired by the Console branch of oci-retention.py.
export async function withDeploymentLock(root, run) {
  await mkdir(root, { recursive: true })
  const lock = path.join(root, '.console-deploy.lock')
  try { await mkdir(lock, { mode: 0o700 }) }
  catch (error) { if (error.code === 'EEXIST') throw new Error('Console deployment root is locked'); throw error }
  try { return await run() }
  finally { await rmdir(lock) }
}

export function installRelease(source, root, { manifestSha256 } = {}) {
  return withDeploymentLock(root, () => installLocked(source, root, manifestSha256))
}
async function installLocked(source, root, manifestSha256) {
  const approved = manifestSha256 ?? sha256(await readFile(path.join(source, 'manifest.json')))
  const manifest = await verifyRelease(source, { manifestSha256: approved })
  const releases = await deploymentDirectory(root)
  const destination = path.join(releases, manifest.releaseId)
  if (await exists(destination)) {
    await verifyRelease(destination, { releases, manifestSha256: approved })
    await publicPermissions(destination)
    return manifest
  }
  const temporary = path.join(root, `.incoming-${randomUUID()}`)
  try {
    await cp(source, temporary, { recursive: true, errorOnExist: true, force: false })
    await verifyRelease(temporary, { releases, manifestSha256: approved })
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
export function activateRelease(root, id, expectedCurrent, { manifestSha256 } = {}) {
  return withDeploymentLock(root, () => activateLocked(root, id, expectedCurrent, manifestSha256))
}
async function activateLocked(root, id, expectedCurrent, manifestSha256) {
  validateReleaseId(id)
  const state = await releaseStatus(root)
  if (expectedCurrent !== undefined && state.current !== expectedCurrent) throw new Error('Console current changed; derive and verify the candidate again')
  const releases = await deploymentDirectory(root)
  const candidate = path.join(releases, id), info = await lstat(candidate)
  if (!info.isDirectory() || info.isSymbolicLink()) throw new Error('Release candidate must be a real directory')
  const manifest = await verifyRelease(candidate, { releases, manifestSha256 })
  if (manifest.releaseId !== id) throw new Error('Candidate release id mismatch')
  if (state.current === id) return state
  if (state.current) await point(root, 'previous', state.current)
  await point(root, 'current', id)
  return releaseStatus(root)
}
export function rollbackRelease(root, expectedCurrent, { manifestSha256 } = {}) {
  return withDeploymentLock(root, async () => {
    const { previous } = await releaseStatus(root)
    if (!previous) throw new Error('No previous release to restore')
    return activateLocked(root, previous, expectedCurrent, manifestSha256)
  })
}

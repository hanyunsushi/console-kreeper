import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import { createReadStream, createWriteStream } from 'node:fs'
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, rename, rm, writeFile, lstat, copyFile, cp, readlink } from 'node:fs/promises'
import { homedir } from 'node:os'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { fileURLToPath } from 'node:url'
import { validateReleaseId, sha256, sealRelease, verifyRelease, installRelease, activateRelease, rollbackRelease, releaseStatus } from './release/lib.mjs'

const execute = promisify(execFile)
const host = path.resolve(fileURLToPath(new URL('..', import.meta.url)))
const { values, positionals } = parseArgs({ allowPositionals: true, options: {
  id: { type: 'string' }, output: { type: 'string' }, kreeproxy: { type: 'string' }, kreepai: { type: 'string' }, marketing: { type: 'string' }, authentik: { type: 'string' }, openstock: {type:'string'}, 'reuse-from': { type: 'string' }, 'expect-current': { type: 'string' }, 'manifest-sha256': { type: 'string' },
} })

async function sourceState(root, subtree = false) {
  const { stdout: head } = await execute('git', ['rev-parse', 'HEAD'], { cwd: root })
  const { stdout: status } = await execute('git', ['status', '--porcelain'], { cwd: root })
  const { stdout: list } = await execute('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, maxBuffer: 8 * 1024 * 1024 })
  const files = [...new Set(list.split('\0').filter(Boolean))].filter(file => subtree === 'openstock' ? /^(app\/|microfrontend\/|components\/|hooks\/|lib\/|public\/|scripts\/|package[^/]*\.json$|vite\.config\.ts$|postcss\.config\.mjs$|tsconfig[^/]*\.json$)/.test(file) : subtree === 'web' ? /^(web\/(src\/|public\/|scripts\/|bundler\/|packages\/|paths\/|package[^/]*\.json$|pnpm-lock\.yaml$|tsconfig[^/]*\.json$)|packages\/|pnpm-lock\.yaml$|package\.json$)/.test(file) : subtree
    ? /^frontend\/(src\/|public\/|scripts\/|index\.html$|package[^/]*\.json$|pnpm-lock\.yaml$|vite\.config\.ts$|tailwind\.config\.js$|tsconfig[^/]*\.json$)/.test(file)
    : /^(src\/|public\/|scripts\/|deploy\/|index\.html$|package[^/]*\.json$|pnpm-lock\.yaml$|vite\.config\.ts$|postcss\.config\.mjs$|tsconfig[^/]*\.json$)/.test(file)).sort()
  const contents = []
  for (const file of files) {
    try {
      const absolute = path.join(root, file), info = await lstat(absolute)
      const content = info.isSymbolicLink() ? `symlink:${await readlink(absolute)}` : info.isFile() ? await readFile(absolute) : null
      if (content !== null) contents.push(`${file}\0${sha256(content)}`)
    }
    catch (error) { if (error.code !== 'ENOENT') throw error }
  }
  return { head: head.trim(), dirty: Boolean(status.trim()), sourceSha256: sha256(contents.join('\n')) }
}
async function buildProject(name, root, script, env, logFile) {
  await mkdir(path.dirname(logFile), { recursive: true })
  const log = createWriteStream(logFile, { flags: 'wx' })
  const command = ['kreeproxy','openstock'].includes(name) ? 'npm' : 'pnpm'
  const code = await new Promise((resolve, reject) => {
    const child = spawn(command, ['run', script], { cwd: root, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] })
    child.stdout.pipe(log, { end: false }); child.stderr.pipe(log, { end: false })
    child.once('error', reject); child.once('close', resolve)
  }).finally(() => log.end())
  if (code !== 0) throw new Error(`${name} build failed; see ${logFile}`)
  console.log(`${name} build verified`)
}
async function build() {
  const id = validateReleaseId(values.id || `console-${new Date().toISOString().replace(/\D/g, '').slice(0, 14)}`)
  const output = path.resolve(values.output || path.join(host, 'output/releases'))
  const roots = { host, kreeproxy: path.resolve(values.kreeproxy || path.join(homedir(), 'qing-zhou-fork')), kreepai: path.resolve(values.kreepai || path.join(homedir(), 'sub2api-src')), marketing: path.resolve(values.marketing || path.join(homedir(), 'marketing-dashboard')), authentik: path.resolve(values.authentik || path.join(homedir(), 'authentik')), openstock:path.resolve(values.openstock || path.join(homedir(),'openstock')) }
  await mkdir(output, { recursive: true })
  for (const file of [path.join(output, id), path.join(output, `${id}.tar.gz`), path.join(output, `${id}.tar.gz.sha256`)]) {
    try { await lstat(file) } catch (error) { if (error.code === 'ENOENT') continue; throw error }
    throw new Error(`Release output already exists: ${file}`)
  }
  // Reserve the id before compiling; existing releases and build logs are never overwritten.
  const reservation = path.join(output, `.${id}.reserved`)
  await writeFile(reservation, '', { flag: 'wx' })
  const staging = await mkdtemp(path.join(output, `.build-${id}-`))
  try {
    const reuse = values['reuse-from'] ? await verifyRelease(path.resolve(values['reuse-from'])) : null
    const reused = new Set(reuse ? ['kreeproxy', 'kreepai', 'marketing', 'authentik'].filter(key => reuse.remotes[key]) : [])
    const subtree = key => key === 'openstock' ? 'openstock' : key === 'authentik' ? 'web' : !['host', 'marketing'].includes(key)
    const before = Object.fromEntries(await Promise.all(Object.entries(roots).map(async ([key, root]) => [key, reused.has(key) ? { ...reuse.sources[key], retainedFromRelease: reuse.releaseId } : await sourceState(root, subtree(key))])))
    const { stdout: pnpmVersion } = await execute('pnpm', ['--version'], { cwd: host })
    before.host.build = { node: process.version, pnpm: pnpmVersion.trim(), assetBase: `/releases/${id}/host/` }
    for (const key of reused) await cp(path.join(path.resolve(values['reuse-from']), 'apps', key), path.join(staging, 'apps', key), { recursive: true })
    const jobs = Object.entries(roots).filter(([key]) => !reused.has(key)).map(([key, root]) => buildProject(key, ['host', 'marketing', 'openstock'].includes(key) ? root : path.join(root, key === 'authentik' ? 'web' : 'frontend'), key === 'host' ? 'build' : 'build:microfrontend', {
      VITE_CONSOLE_RELEASE_ID: id,
      ...(key === 'host' ? {
        CONSOLE_HOST_ASSET_BASE: `/releases/${id}/host/`, CONSOLE_HOST_OUT_DIR: path.join(staging, 'host'),
      } : {
        CONSOLE_MFE_ASSET_BASE: `/releases/${id}/apps/${key}/microfrontend/`, CONSOLE_MFE_OUT_DIR: path.join(staging, 'apps', key, 'microfrontend'),
      }),
    }, path.join(output, 'logs', `${id}-${key}.log`)))
    const built = await Promise.allSettled(jobs)
    for (const result of built) if (result.status === 'rejected') throw result.reason
    for (const [key, root] of Object.entries(roots)) {
      if (reused.has(key)) continue
      const after = await sourceState(root, subtree(key))
      if (after.head !== before[key].head || after.sourceSha256 !== before[key].sourceSha256) throw new Error(`${key} source changed during build; rebuild with a new release id`)
    }
    const manifest = await sealRelease(staging, id, before)
    const destination = path.join(output, id)
    await rename(staging, destination)
    const archive = path.join(output, `${id}.tar.gz`)
    const packaging = await mkdtemp(path.join(output, `.package-${id}-`))
    try {
      await mkdir(path.join(packaging, 'tools'))
      for (const file of ['deploy.mjs', 'lib.mjs']) await copyFile(path.join(host, 'scripts/release', file), path.join(packaging, 'tools', file))
      await execute('tar', ['--no-xattrs', '-czf', archive, '-C', output, id, '-C', packaging, 'tools'], { env: { ...process.env, COPYFILE_DISABLE: '1' } })
    } finally { await rm(packaging, { recursive: true, force: true }) }
    const digest = createHash('sha256')
    for await (const chunk of createReadStream(archive)) digest.update(chunk)
    await writeFile(`${archive}.sha256`, `${digest.digest('hex')}  ${path.basename(archive)}\n`, { flag: 'wx' })
    console.log(JSON.stringify({ releaseId: id, files: Object.keys(manifest.files).length, directory: destination, archive }, null, 2))
  } finally { await rm(staging, { recursive: true, force: true }) }
}
try {
  const [command, first, second] = positionals
  const expected = values['expect-current'] === '-' ? null : values['expect-current']
  const verification = { manifestSha256: values['manifest-sha256'] }
  if (command === 'build') await build()
  else if (command === 'verify' && first) { const m = await verifyRelease(path.resolve(first), verification); console.log(JSON.stringify({ releaseId: m.releaseId, files: Object.keys(m.files).length, verified: true })) }
  else if (command === 'install' && first && second) { const m = await installRelease(path.resolve(first), path.resolve(second), verification); console.log(JSON.stringify({ installed: m.releaseId, activated: false })) }
  else if (command === 'activate' && first && second) console.log(JSON.stringify(await activateRelease(path.resolve(first), second, expected, verification)))
  else if (command === 'rollback' && first) console.log(JSON.stringify(await rollbackRelease(path.resolve(first), expected, verification)))
  else if (command === 'status' && first) console.log(JSON.stringify(await releaseStatus(path.resolve(first))))
  else throw new Error('Usage: release.mjs build [--id ID] | verify DIRECTORY | install BUNDLE DEPLOY_ROOT | activate DEPLOY_ROOT ID | rollback DEPLOY_ROOT | status DEPLOY_ROOT')
} catch (error) { console.error(error.message); process.exitCode = 1 }

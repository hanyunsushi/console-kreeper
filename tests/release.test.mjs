import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink, stat, chmod } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { sealRelease, verifyRelease, installRelease, activateRelease, rollbackRelease, releaseStatus, validateReleaseId } from '../scripts/release/lib.mjs'
import { releaseHostPlugin } from '../scripts/release/host-plugin.mjs'

async function fixture(t, id) {
  const base = await mkdtemp(path.join(os.tmpdir(), 'console-release-test-'))
  t.after(() => rm(base, { recursive: true, force: true }))
  const bundle = path.join(base, 'bundle'), deploy = path.join(base, 'deployment')
  const files = {
    'host/index.html': `<link rel="icon" href="/releases/${id}/host/console-mark.svg"><script src="/releases/${id}/runtime-config.js"></script><script type="module" src="/releases/${id}/host/assets/main.js"></script>`,
    'host/assets/main.js': 'console.log("host")', 'host/console-mark.svg': '<svg/>',
    'apps/kreeproxy/microfrontend/kreeproxy-microfrontend.js': 'export function mount(){}',
    'apps/kreeproxy/microfrontend/qingzhou-frontend.css': '@scope (.console-kreeproxy-surface) {}',
    'apps/kreepai/microfrontend/kreepai-microfrontend.js': 'export function mount(){}',
    'apps/kreepai/microfrontend/style.css': '@scope (.console-kreepai-surface) {}',
  }
  for (const [file, data] of Object.entries(files)) { await mkdir(path.dirname(path.join(bundle, file)), { recursive: true }); await writeFile(path.join(bundle, file), data) }
  await sealRelease(bundle, id, { host: { head: 'local', dirty: true } })
  return { bundle, deploy }
}

test('release bootstrap is a blocking external script ahead of Host modules, absent from ordinary builds', () => {
  assert.deepEqual(releaseHostPlugin(undefined).transformIndexHtml(), [])
  assert.deepEqual(releaseHostPlugin('a').transformIndexHtml(), [{ tag: 'script', attrs: { src: '/releases/a/runtime-config.js' }, injectTo: 'head-prepend' }])
})
test('branding assets follow the HTML declaration and stay inside their immutable release', async t => {
  const { bundle } = await fixture(t, 'brand')
  const index = path.join(bundle, 'host/index.html')
  const original = await readFile(index, 'utf8')
  await writeFile(index, original.replace('console-mark.svg', 'favicon.png'))
  await writeFile(path.join(bundle, 'host/favicon.png'), 'brand-image')
  await rm(path.join(bundle, 'host/console-mark.svg'))
  await rm(path.join(bundle, 'manifest.json'))
  await sealRelease(bundle, 'brand')
  await writeFile(index, (await readFile(index, 'utf8')).replace('/releases/brand/host/favicon.png', '/releases/other/host/favicon.png'))
  await rm(path.join(bundle, 'manifest.json'))
  await assert.rejects(sealRelease(bundle, 'brand'), /icon or manifest must exist/)
})
test('install, activation and rollback preserve old files and never replace the active version before explicit activation', async t => {
  const a = await fixture(t, 'a'), b = await fixture(t, 'b')
  await installRelease(a.bundle, a.deploy); assert.deepEqual(await releaseStatus(a.deploy), { current: null, previous: null })
  assert.equal((await stat(path.join(a.deploy, 'releases/a'))).mode & 0o777, 0o755)
  assert.equal((await stat(path.join(a.deploy, 'releases/a/host/index.html'))).mode & 0o777, 0o644)
  await chmod(path.join(a.deploy, 'releases/a'), 0o700)
  await installRelease(a.bundle, a.deploy)
  assert.equal((await stat(path.join(a.deploy, 'releases/a'))).mode & 0o777, 0o755)
  await activateRelease(a.deploy, 'a')
  await installRelease(b.bundle, a.deploy); assert.equal((await releaseStatus(a.deploy)).current, 'a')
  assert.deepEqual(await activateRelease(a.deploy, 'b'), { current: 'b', previous: 'a' })
  assert.ok((await readFile(path.join(a.deploy, 'releases/a/host/index.html'), 'utf8')).includes('/releases/a/'))
  assert.deepEqual(await rollbackRelease(a.deploy), { current: 'a', previous: 'b' })
  assert.equal((await verifyRelease(path.join(a.deploy, 'current'))).releaseId, 'a')
})
test('corrupt, incomplete or extra files block activation while the existing current release stays usable', async t => {
  const a = await fixture(t, 'a'), b = await fixture(t, 'b')
  await installRelease(a.bundle, a.deploy); await activateRelease(a.deploy, 'a'); await installRelease(b.bundle, a.deploy)
  await writeFile(path.join(a.deploy, 'releases/b/host/assets/main.js'), 'changed')
  await assert.rejects(activateRelease(a.deploy, 'b'), /integrity mismatch/)
  assert.equal((await releaseStatus(a.deploy)).current, 'a')
  await rm(path.join(b.bundle, 'host/assets/main.js')); await assert.rejects(verifyRelease(b.bundle), /file list mismatch/)
  await writeFile(path.join(a.bundle, 'host/extra.js'), 'extra'); await assert.rejects(verifyRelease(a.bundle), /file list mismatch/)
})
test('immutable ids, symlink boundaries and existing real current directories are protected', async t => {
  const a = await fixture(t, 'a')
  for (const id of ['../a', '/a', 'a/b', 'a b', '', 'A']) assert.throws(() => validateReleaseId(id), /Invalid release/)
  await installRelease(a.bundle, a.deploy)
  const another = await fixture(t, 'a'); await writeFile(path.join(another.bundle, 'host/assets/main.js'), 'different')
  await assert.rejects(installRelease(another.bundle, a.deploy), /integrity mismatch/)
  await mkdir(path.join(a.deploy, 'current')); await writeFile(path.join(a.deploy, 'current/user-data'), 'preserve')
  await assert.rejects(activateRelease(a.deploy, 'a'), /Refusing to replace/)
  assert.equal(await readFile(path.join(a.deploy, 'current/user-data'), 'utf8'), 'preserve')
  await symlink('/etc/passwd', path.join(a.bundle, 'host/external')); await assert.rejects(verifyRelease(a.bundle), /cannot contain symlinks/)
})
test('unrelated data and credentials cannot enter a sealed release', async t => {
  const a = await fixture(t, 'a')
  await writeFile(path.join(a.bundle, 'host/.env'), 'not-a-real-secret')
  await assert.rejects(verifyRelease(a.bundle), /Unexpected release file/)
})


test('authentik artifacts are required only for releases declaring that source', async t => {
  const {bundle} = await fixture(t, 'authentik')
  await rm(path.join(bundle, 'manifest.json'))
  await assert.rejects(sealRelease(bundle, 'authentik', {authentik:{head:'test'}}), /Required release artifact/)
  await rm(path.join(bundle, 'manifest.json'))
  const remote = path.join(bundle, 'apps/authentik/microfrontend')
  await mkdir(remote, {recursive:true})
  await writeFile(path.join(remote, 'authentik-microfrontend.js'), 'export function mount(){}')
  await writeFile(path.join(remote, 'authentik.css'), '@scope (.console-authentik-surface){}')
  const manifest = await sealRelease(bundle, 'authentik', {authentik:{head:'test'}})
  assert.match(manifest.remotes.authentik.entry, /authentik-microfrontend.js$/)
  await verifyRelease(bundle)
})

test('OpenStock joins new releases while all older release contracts remain valid', async t => {
  const {bundle}=await fixture(t,'openstock')
  await rm(path.join(bundle,'manifest.json'))
  await assert.rejects(sealRelease(bundle,'openstock',{openstock:{head:'test'}}),/Required release artifact/)
  await rm(path.join(bundle,'manifest.json'))
  const remote=path.join(bundle,'apps/openstock/microfrontend')
  await mkdir(remote,{recursive:true})
  await writeFile(path.join(remote,'openstock-microfrontend.js'),'export function mount(){}')
  await writeFile(path.join(remote,'openstock.css'),'@scope (.console-openstock-surface){}')
  const manifest=await sealRelease(bundle,'openstock',{openstock:{head:'test'}})
  assert.match(manifest.remotes.openstock.entry,/openstock-microfrontend.js$/)
  await verifyRelease(bundle)
})

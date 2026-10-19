// Portable deployment entry: only Node's standard library, no repository or backend dependencies.
import path from 'node:path'
import { verifyRelease, installRelease, activateRelease, rollbackRelease, releaseStatus } from './lib.mjs'

try {
  const [command, first, second] = process.argv.slice(2)
  if (command === 'verify' && first) { const m = await verifyRelease(path.resolve(first)); console.log(JSON.stringify({ releaseId: m.releaseId, verified: true })) }
  else if (command === 'install' && first && second) { const m = await installRelease(path.resolve(first), path.resolve(second)); console.log(JSON.stringify({ installed: m.releaseId, activated: false })) }
  else if (command === 'activate' && first && second) console.log(JSON.stringify(await activateRelease(path.resolve(first), second)))
  else if (command === 'rollback' && first) console.log(JSON.stringify(await rollbackRelease(path.resolve(first))))
  else if (command === 'status' && first) console.log(JSON.stringify(await releaseStatus(path.resolve(first))))
  else throw new Error('Usage: deploy.mjs verify BUNDLE | install BUNDLE DEPLOY_ROOT | activate DEPLOY_ROOT ID | rollback DEPLOY_ROOT | status DEPLOY_ROOT')
} catch (error) { console.error(error.message); process.exitCode = 1 }

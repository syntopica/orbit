// `pnpm sample`: the built server over the e2e fixtures, until Ctrl+C.
// It deletes and recreates e2e/.tmp.
import { createJiti } from 'jiti'

process.umask(0o077)
const load = createJiti(import.meta.url)
const { default: setup } = await load.import('./globalSetup.ts')
const { E2E } = await load.import('./support/paths.ts')
const stop = await setup()
console.log('Open', E2E.baseURL)
console.log('Use the token in e2e/.tmp/token')
await new Promise((resolve) => {
  process.once('SIGINT', resolve)
  process.once('SIGTERM', resolve)
})
await stop()

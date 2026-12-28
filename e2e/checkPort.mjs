// The gate runs this first: a taken port would otherwise fail it at the end.
import { createJiti } from 'jiti'

const load = createJiti(import.meta.url)
const { assertPortFree } = await load.import('./support/assertPortFree.ts')
await assertPortFree()

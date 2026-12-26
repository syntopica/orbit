import { readdir } from 'node:fs/promises'
import { join } from 'node:path'

import { isNotFound } from '../fs/isNotFound'

// tadu creates `open/` with the first open task, so a backlog without the
// folder has none.
export const listTaduTaskFiles = async (backlog: string): Promise<string[]> => {
  const folder = join(backlog, 'open')
  try {
    const names = await readdir(folder)
    return names
      .filter((name) => name.endsWith('.json') && !name.startsWith('.'))
      .sort()
      .map((name) => join(folder, name))
  } catch (error) {
    if (isNotFound(error)) return []
    throw error
  }
}

import { readFile } from 'node:fs/promises'

import { isNotFound } from '../fs/isNotFound'
import type { TaduTask } from '../types/TaduTask'
import { taduTaskSchema } from './taduTaskSchema'

// Null when the file went away after the listing: the task was just closed.
export const readTaduTask = async (
  file: string,
  signal: AbortSignal,
): Promise<TaduTask | null> => {
  try {
    const text = await readFile(file, { encoding: 'utf8', signal })
    return taduTaskSchema.parse(JSON.parse(text))
  } catch (error) {
    if (isNotFound(error)) return null
    throw error
  }
}

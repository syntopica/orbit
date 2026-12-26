import { isNotFound } from '../fs/isNotFound'
import type { TaduTask } from '../types/TaduTask'
import { readTaduJson } from './readTaduJson'
import { taduTaskSchema } from './taduTaskSchema'

// Null when the file went away after the listing: the task was just closed.
export const readTaduTask = async (
  file: string,
  signal: AbortSignal,
): Promise<TaduTask | null> => {
  try {
    return taduTaskSchema.parse(await readTaduJson(file, signal))
  } catch (error) {
    if (isNotFound(error)) return null
    throw error
  }
}

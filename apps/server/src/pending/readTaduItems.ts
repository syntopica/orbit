import type { PendingView } from '@orbit/contract'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import { listTaduTaskFiles } from './listTaduTaskFiles'
import { readTaduTask } from './readTaduTask'
import { taduMarkerSchema } from './taduMarkerSchema'
import { toTaduItem } from './toTaduItem'

// One file at a time: a backlog can hold more tasks than launchd's default
// limit of open files.
export const readTaduItems = async (
  backlog: string,
  source: string,
  signal: AbortSignal,
): Promise<PendingView['items']> => {
  const marker = await readFile(join(backlog, 'tadu.json'), {
    encoding: 'utf8',
    signal,
  })
  const { categories } = taduMarkerSchema.parse(JSON.parse(marker))
  const items: PendingView['items'][number][] = []
  for (const file of await listTaduTaskFiles(backlog)) {
    const task = await readTaduTask(file, signal)
    const item =
      task === null ? null : toTaduItem(task, source, file, categories)
    if (item !== null) items.push(item)
  }
  return items
}

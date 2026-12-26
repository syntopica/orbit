import { basename } from 'node:path'

import type { TodoFile } from '../types/TodoFile'
import type { TodoSourceResult } from '../types/TodoSourceResult'
import { parseTodoItems } from './parseTodoItems'
import { readCappedTodoFile } from './readCappedTodoFile'
import { readTaduItems } from './readTaduItems'

// A path ending in `.tadu` is a tadu format 2 backlog; any other is Markdown.
export const readTodoSource = async (
  file: TodoFile,
  signal: AbortSignal,
): Promise<TodoSourceResult> => {
  const id = `todo:${file.name}`
  const source: TodoSourceResult['source'] = {
    id,
    kind: 'todo',
    name: file.name,
    status: 'ok',
    count: 0,
  }
  try {
    if (basename(file.path) === '.tadu') {
      const items = await readTaduItems(file.path, id, signal)
      return { source: { ...source, count: items.length }, items }
    }
    const bytes = await readCappedTodoFile(file.path, signal)
    if (bytes === null)
      return { source: { ...source, status: 'too_large' }, items: [] }
    const items = parseTodoItems(bytes.toString('utf8'), id, file.path)
    return { source: { ...source, count: items.length }, items }
  } catch (error) {
    if (signal.aborted) throw error
    return { source: { ...source, status: 'unreadable' }, items: [] }
  }
}

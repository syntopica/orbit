import type { PendingView } from '@orbit/contract'

import type { TaduTask } from '../types/TaduTask'
import { capTodoTitle } from './capTodoTitle'
import { createTodoItem } from './createTodoItem'
import { taduTaskState } from './taduTaskState'

export const toTaduItem = (
  task: TaduTask,
  source: string,
  file: string,
  categories: Readonly<Record<string, string>>,
): PendingView['items'][number] | null => {
  const state = taduTaskState(task.state)
  if (state === null) return null
  const category = task.category ?? null
  const section = category === null ? null : (categories[category] ?? category)
  return capTodoTitle({
    ...createTodoItem(source, file, 1, { state, title: task.title, section }),
    id: `${source}:${task.id}`,
    detail: task.notes.join('\n').slice(0, 4000),
  })
}

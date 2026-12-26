import type { TaduTask } from '../types/TaduTask'
import type { TodoItemValues } from '../types/TodoItemValues'

export const taduTaskState = (
  state: TaduTask['state'],
): TodoItemValues['state'] | null => {
  if (state === 'pending') return 'open'
  if (state === 'in_progress') return 'partial'
  if (state === 'blocked') return 'blocked'
  return null
}

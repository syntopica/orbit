import { readCappedTodoFile } from './readCappedTodoFile'

export const readTaduJson = async (
  path: string,
  signal: AbortSignal,
): Promise<unknown> => {
  const bytes = await readCappedTodoFile(path, signal)
  if (bytes === null) throw new Error('backlog file over the size limit')
  return JSON.parse(bytes.toString('utf8'))
}

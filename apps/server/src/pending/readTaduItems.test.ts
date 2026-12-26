import { mkdir, mkdtemp, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { readTodoSource } from './readTodoSource'

const backlog = async (
  marker: object,
  tasks: readonly object[] | null,
): Promise<string> => {
  const path = join(await mkdtemp(join(tmpdir(), 'orbit-tadu-')), '.tadu')
  await mkdir(path)
  await writeFile(join(path, 'tadu.json'), JSON.stringify(marker))
  if (tasks === null) return path
  await mkdir(join(path, 'open'))
  await Promise.all(
    tasks.map(async (task, index) =>
      writeFile(
        join(path, 'open', `t-${String(index)}.json`),
        JSON.stringify({ tadu: 2, id: `t-${String(index)}`, ...task }),
      ),
    ),
  )
  return path
}

const read = async (path: string) =>
  readTodoSource({ name: 'tasks', path }, new AbortController().signal)

describe('readTaduItems', () => {
  it('lists each open task with its own id, state, section and file', async () => {
    const path = await backlog({ tadu: 2, categories: { api: 'API' } }, [
      { title: 'One', state: 'pending', category: 'api', notes: ['a', 'b'] },
      { title: 'Two', state: 'in_progress', category: 'other' },
      { title: 'Three', state: 'blocked' },
      { title: 'Four', state: 'done' },
    ])
    const { source, items } = await read(path)
    expect(source).toMatchObject({ status: 'ok', count: 3 })
    expect(items.map((item) => [item.id, item.state, item.section])).toEqual([
      ['todo:tasks:t-0', 'open', 'API'],
      ['todo:tasks:t-1', 'partial', 'other'],
      ['todo:tasks:t-2', 'blocked', null],
    ])
    expect(items[0]).toMatchObject({
      title: 'One',
      detail: 'a\nb',
      ref: { file: join(path, 'open', 't-0.json'), line: 1 },
    })
  })
  it('counts a backlog with no open folder as empty, through a link too', async () => {
    const path = await backlog({ tadu: 2 }, null)
    const link = join(await mkdtemp(join(tmpdir(), 'orbit-tadu-')), '.tadu')
    await symlink(path, link)
    expect((await read(link)).source).toMatchObject({ status: 'ok', count: 0 })
  })
  it.each([
    ['no marker', join(tmpdir(), 'orbit-tadu-none', '.tadu')],
    ['another format', backlog({ tadu: 3 }, [])],
    [
      'a recovery in progress',
      backlog({ tadu: 2, 'x-format-1-recovering': 'abc' }, []),
    ],
    [
      'an invalid task',
      backlog({ tadu: 2 }, [{ title: 'One', state: 'unknown' }]),
    ],
    [
      'a task over the size limit',
      backlog({ tadu: 2 }, [
        { title: 'One', state: 'pending', extra: 'x'.repeat(1_048_576) },
      ]),
    ],
  ])('is unreadable with %s', async (_, path) => {
    expect((await read(await path)).source).toMatchObject({
      status: 'unreadable',
      count: 0,
    })
  })
})

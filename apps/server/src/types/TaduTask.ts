import type { z } from 'zod'

import type { taduTaskSchema } from '../pending/taduTaskSchema'

export type TaduTask = z.infer<typeof taduTaskSchema>

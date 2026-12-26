import { z } from 'zod'

export const taduTaskSchema = z.object({
  tadu: z.literal(2),
  id: z.string().min(1),
  title: z.string(),
  state: z.enum(['pending', 'in_progress', 'blocked', 'done', 'cancelled']),
  category: z.string().optional(),
  notes: z.array(z.string()).default([]),
})

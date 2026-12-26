import { z } from 'zod'

// tadu writes `x-format-1-recovering` while it replaces task files, when one
// task can exist under two ids.
export const taduMarkerSchema = z.object({
  tadu: z.literal(2),
  categories: z.record(z.string(), z.string()).default({}),
  'x-format-1-recovering': z.never().optional(),
})

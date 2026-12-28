import type { ActivityColumn } from '../types/ActivityColumn'
import { formatBucketRange } from './formatBucketRange'
import { formatCount } from './formatCount'
import { formatCountedLabel } from './formatCountedLabel'

export const formatActivitySummary = (column: ActivityColumn): string =>
  `${formatBucketRange(column.start, column.end)}: ${formatCount(column.total)} ${formatCountedLabel(column.total, 'attempts')}, ${formatCount(column.failed)} failed, ${formatCount(column.sampling)} sampling`

import { describe, expect, it } from 'vitest'

import { formatCountedLabel } from './formatCountedLabel'

describe('formatCountedLabel', () => {
  it('takes the singular noun for a count of one only', () => {
    expect(formatCountedLabel(1, 'records not indexed')).toBe(
      'record not indexed',
    )
    expect(formatCountedLabel(1, 'open TODOs')).toBe('open TODO')
    expect(formatCountedLabel(0, 'attempts')).toBe('attempts')
    expect(formatCountedLabel(2, 'items')).toBe('items')
  })
})

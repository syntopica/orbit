import { formatCountedLabel } from '../../formatters/formatCountedLabel'
import type { PendingGroupToggleProps } from '../../types/PendingGroupToggleProps'

export const PendingGroupToggle = ({ model }: PendingGroupToggleProps) => (
  <div className="flex items-center justify-between gap-3">
    <p className="text-muted text-sm">
      {model.items.length} {formatCountedLabel(model.items.length, 'items')}
    </p>
    <button
      type="button"
      className="border-line rounded-lg border px-3 py-2 text-sm"
      onClick={() => {
        model.groups.setAll(!model.groups.allOpen)
      }}
    >
      {model.groups.allOpen ? 'Collapse all' : 'Expand all'}
    </button>
  </div>
)

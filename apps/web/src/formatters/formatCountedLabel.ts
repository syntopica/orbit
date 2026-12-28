// Labels are written in the plural; a count of one takes the singular noun.
export const formatCountedLabel = (count: number, label: string): string =>
  count === 1
    ? label.replace(
        /\b(attempt|capture|check|clip|conversation|failure|issue|item|job|node|page|record|TODO)s\b/,
        '$1',
      )
    : label

export function CategoryBadge({ category = 'Work' }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-md border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--ff-text-secondary)]">
      {category}
    </span>
  )
}

const PRIORITY_STYLES = {
  High: 'border-[#F16B78]/30 bg-[#F16B78]/12 text-[#F16B78]',
  Medium: 'border-[#F5A442]/30 bg-[#F5A442]/12 text-[#F5A442]',
  Low: 'border-[#37B9E9]/30 bg-[#37B9E9]/12 text-[#37B9E9]',
}

export function PriorityBadge({ priority = 'Medium' }) {
  const style = PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style}`}
    >
      {priority}
    </span>
  )
}

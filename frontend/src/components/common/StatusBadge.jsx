const STATUS_STYLES = {
  'High Risk': 'border-[#F16B78]/30 bg-[#F16B78]/15 text-[#F16B78]',
  'Due Soon': 'border-[#F5A442]/30 bg-[#F5A442]/15 text-[#F5A442]',
  'On Track': 'border-[#27C990]/30 bg-[#27C990]/15 text-[#27C990]',
  Active: 'border-[#795BFF]/40 bg-[#795BFF]/20 text-[#B8A8FF]',
  'AI Block': 'border-[#37B9E9]/35 bg-[#37B9E9]/15 text-[#37B9E9]',
  Completed: 'border-[#27C990]/30 bg-[#27C990]/15 text-[#27C990]',
  Upcoming: 'border-[#303750] bg-[#191E32] text-[#9BA4BE]',
}

export function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Upcoming
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style}`}
    >
      {status}
    </span>
  )
}

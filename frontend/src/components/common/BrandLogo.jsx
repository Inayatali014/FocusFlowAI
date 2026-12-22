export function BrandLogo({ collapsed = false }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#8C73FF] to-[#5B3EE8] shadow-md shadow-[#795BFF]/25">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect x="4" y="5" width="16" height="3" rx="1.5" fill="#F5F6FC" />
          <rect
            x="4"
            y="10.5"
            width="12"
            height="3"
            rx="1.5"
            fill="#F5F6FC"
            fillOpacity="0.9"
          />
          <rect x="4" y="16" width="8" height="3" rx="1.5" fill="#37B9E9" />
        </svg>
      </div>
      {!collapsed && (
        <div className="min-w-0 text-left">
          <div className="truncate text-[15px] font-bold tracking-tight text-[var(--ff-text-primary)]">
            FocusFlow AI
          </div>
          <div className="truncate text-[11px] font-medium text-[var(--ff-text-secondary)]">
            Work smarter
          </div>
        </div>
      )}
    </div>
  )
}

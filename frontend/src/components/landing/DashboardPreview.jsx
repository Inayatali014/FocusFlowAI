import { Sparkles } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts'
import { useTheme } from '../../context/themeStore'
import { PREVIEW_SCHEDULE, PREVIEW_WEEKLY_DATA } from '../../data/landingData'
import { PriorityBadge } from '../common/PriorityBadge'
import { StatusBadge } from '../common/StatusBadge'
import { Card } from '../ui/Card'
import { ProgressBar } from '../ui/ProgressBar'

export function DashboardPreview() {
  const { isDark } = useTheme()

  const chartPalette = isDark
    ? {
        grid: 'rgba(155, 164, 190, 0.12)',
        tick: '#9BA4BE',
        focus: '#795BFF',
        focusToday: '#9279FF',
        meetings: '#37B9E9',
        todayRing: '#37B9E9',
        gapStroke: '#1D233A',
      }
    : {
        grid: 'rgba(105, 113, 138, 0.15)',
        tick: '#5E6680',
        focus: '#795BFF',
        focusToday: '#6140EE',
        meetings: '#159BC8',
        todayRing: '#159BC8',
        gapStroke: '#FFFFFF',
      }

  return (
    <Card
      aria-label="Illustrative preview of the FocusFlow AI dashboard"
      className="overflow-hidden border-[var(--ff-border)] bg-[var(--ff-bg-card)] shadow-[var(--ff-shadow-popover)]"
    >
      {/* Window chrome */}
      <div className="flex items-center justify-between border-b border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)] px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ff-danger)]/65" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ff-warning)]/65" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--ff-success)]/65" />
        </div>
        <span className="text-[11px] font-medium text-[var(--ff-text-secondary)]">
          FocusFlow AI · Overview
        </span>
        <span className="rounded-md bg-[var(--ff-accent-primary-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ff-accent-primary-text)]">
          Preview
        </span>
      </div>

      {/* Preview body */}
      <div className="space-y-4 bg-[var(--ff-bg-main)] p-4 sm:p-5">
        {/* Mini welcome bar */}
        <div className="ff-welcome-gradient flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold tracking-wider text-[var(--ff-accent-secondary-text)] uppercase">
              Peak Focus · 9:00 AM – 11:30 AM
            </p>
            <p className="text-base font-bold text-[var(--ff-text-primary)]">
              Good morning, Elena
            </p>
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              2 high-priority tasks aligned with your morning window.
            </p>
          </div>
          <div className="ff-subsurface inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2">
            <Sparkles className="h-3.5 w-3.5 text-[var(--ff-accent-secondary-text)]" />
            <div>
              <p className="text-[10px] text-[var(--ff-text-secondary)]">
                Deep Work
              </p>
              <p className="text-xs font-bold tabular-nums text-[var(--ff-text-primary)]">
                4h 15m left
              </p>
            </div>
          </div>
        </div>

        {/* Mini KPI strip */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: 'Tasks Done', value: '7 / 12', tone: 'text-[var(--ff-text-primary)]' },
            { label: 'Focus Today', value: '4h 10m', tone: 'text-[var(--ff-accent-secondary-text)]' },
            { label: 'Pending High', value: '2 tasks', tone: 'text-[var(--ff-warning)]' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-card)] px-3 py-2.5"
            >
              <p className="truncate text-[10px] font-medium text-[var(--ff-text-secondary)]">
                {stat.label}
              </p>
              <p className={`mt-1 text-sm font-bold tabular-nums ${stat.tone}`}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Chart + Schedule split */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <div className="rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-card)] p-3.5 lg:col-span-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--ff-text-primary)]">
                Weekly Activity
              </span>
              <div className="flex items-center gap-2 text-[10px] text-[var(--ff-text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: chartPalette.focus }}
                  />
                  Focus
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: chartPalette.meetings }}
                  />
                  Meetings
                </span>
              </div>
            </div>
            <div className="h-[148px] w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={PREVIEW_WEEKLY_DATA}
                  margin={{ top: 6, right: 4, left: -12, bottom: 0 }}
                  barSize={20}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={chartPalette.grid}
                  />
                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: chartPalette.tick, fontSize: 10 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    domain={[0, 8]}
                    ticks={[0, 4, 8]}
                    tick={{ fill: chartPalette.tick, fontSize: 10 }}
                    tickFormatter={(val) => `${val}h`}
                  />
                  <Bar
                    dataKey="deepFocus"
                    stackId="preview"
                    radius={[3, 3, 4, 4]}
                    strokeWidth={1}
                    isAnimationActive={false}
                  >
                    {PREVIEW_WEEKLY_DATA.map((entry) => (
                      <Cell
                        key={`p-focus-${entry.day}`}
                        fill={
                          entry.isToday
                            ? chartPalette.focusToday
                            : chartPalette.focus
                        }
                        stroke={
                          entry.isToday
                            ? chartPalette.todayRing
                            : chartPalette.gapStroke
                        }
                      />
                    ))}
                  </Bar>
                  <Bar
                    dataKey="meetings"
                    stackId="preview"
                    radius={[4, 4, 2, 2]}
                    strokeWidth={1}
                    isAnimationActive={false}
                  >
                    {PREVIEW_WEEKLY_DATA.map((entry) => (
                      <Cell
                        key={`p-meet-${entry.day}`}
                        fill={chartPalette.meetings}
                        stroke={
                          entry.isToday
                            ? chartPalette.todayRing
                            : chartPalette.gapStroke
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-[var(--ff-border-soft)] bg-[var(--ff-bg-card)] p-3.5 lg:col-span-6">
            <p className="text-xs font-semibold text-[var(--ff-text-primary)]">
              Today&apos;s Schedule
            </p>
            <div className="space-y-2">
              {PREVIEW_SCHEDULE.map((item) => (
                <div
                  key={item.title}
                  className="rounded-lg border border-[var(--ff-border-soft)] bg-[var(--ff-bg-secondary)]/75 p-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-[var(--ff-text-secondary)]">
                        {item.time} · {item.subtitle}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-semibold text-[var(--ff-text-primary)]">
                        {item.title}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <PriorityBadge priority={item.priority} />
                    {item.progress > 0 && (
                      <div className="w-20">
                        <ProgressBar
                          value={item.progress}
                          heightClass="h-1"
                          colorClass={
                            item.status === 'AI Block'
                              ? 'bg-[var(--ff-accent-secondary)]'
                              : 'bg-[var(--ff-accent-primary)]'
                          }
                          label={`${item.title} progress`}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

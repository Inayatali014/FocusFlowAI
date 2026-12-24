import { CalendarClock, TrendingUp } from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useTheme } from '../../context/themeStore'
import { EmptyState } from '../common/EmptyState'
import { Card } from '../ui/Card'

function TrendTooltip({ active, payload, mode }) {
  if (!active || !payload || payload.length === 0) return null
  const row = payload[0]?.payload

  return (
    <div className="ff-popover rounded-xl px-3 py-2 text-xs">
      <p className="mb-1 font-semibold text-[var(--ff-text-primary)]">
        {row?.rangeLabel || row?.label}
      </p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4 text-[11px]"
        >
          <span className="flex items-center gap-1.5 text-[var(--ff-text-secondary)]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-semibold tabular-nums text-[var(--ff-text-primary)]">
            {entry.value} {mode === 'tasks' && entry.value === 1 ? 'task' : 'tasks'}
          </span>
        </div>
      ))}
    </div>
  )
}

export function InsightsCharts({ trends, scheduleAdherence }) {
  const { isDark } = useTheme()
  const buckets = trends?.buckets || []

  const hasTaskActivity = buckets.some(
    (b) => b.completed > 0 || b.pending > 0
  )
  const hasPlannedActivity =
    scheduleAdherence?.hasData &&
    buckets.some((b) => b.planned > 0 || b.completedPlanned > 0)

  const palette = isDark
    ? {
        grid: 'rgba(155, 164, 190, 0.12)',
        tick: '#9BA4BE',
        cursor: 'rgba(121, 91, 255, 0.08)',
        completed: '#27C990',
        pending: '#F5A442',
        planned: '#795BFF',
        completedPlanned: '#37B9E9',
      }
    : {
        grid: 'rgba(105, 113, 138, 0.15)',
        tick: '#5E6680',
        cursor: 'rgba(121, 91, 255, 0.06)',
        completed: '#159D70',
        pending: '#C98224',
        planned: '#795BFF',
        completedPlanned: '#159BC8',
      }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Chart 1: Completed vs Pending Trend */}
      <Card className="flex flex-col p-5 sm:p-6 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
              Completion Trend
            </h3>
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              {trends?.granularity === 'weekly' ? 'Weekly' : 'Daily'} task counts
            </p>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--ff-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.completed }}
              />
              Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.pending }}
              />
              Pending
            </span>
          </div>
        </div>

        {!hasTaskActivity ? (
          <div className="flex flex-1 items-center justify-center py-4">
            <EmptyState
              icon={TrendingUp}
              title="No task activity in this period"
              description="Create or complete tasks to see completion trends across time."
            />
          </div>
        ) : (
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={buckets}
                margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={palette.grid}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  minTickGap={14}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <YAxis
                  width={32}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: palette.cursor, radius: 6 }}
                  content={<TrendTooltip mode="tasks" />}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill={palette.completed}
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="pending"
                  name="Pending"
                  fill={palette.pending}
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Chart 2: Planned vs Completed (Smart Planner Data) */}
      <Card className="flex flex-col p-5 sm:p-6 lg:col-span-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
              Planned vs. Completed
            </h3>
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              From Smart Planner
            </p>
          </div>

          <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--ff-text-secondary)]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.planned }}
              />
              Planned
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.completedPlanned }}
              />
              Done
            </span>
          </div>
        </div>

        {!hasPlannedActivity ? (
          <div className="flex flex-1 items-center justify-center py-4">
            <EmptyState
              icon={CalendarClock}
              title="No scheduled tasks yet"
              description="Schedule tasks in Smart Planner during this period to compare planned vs. completed work."
            />
          </div>
        ) : (
          <div className="h-[250px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={buckets}
                margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
                barGap={4}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={palette.grid}
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  minTickGap={14}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <YAxis
                  width={32}
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: palette.cursor, radius: 6 }}
                  content={<TrendTooltip mode="tasks" />}
                />
                <Bar
                  dataKey="planned"
                  name="Planned"
                  fill={palette.planned}
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="completedPlanned"
                  name="Completed Planned"
                  fill={palette.completedPlanned}
                  radius={[5, 5, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>
    </div>
  )
}

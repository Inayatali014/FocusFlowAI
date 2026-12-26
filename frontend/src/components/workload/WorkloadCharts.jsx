import { Layers } from 'lucide-react'
import { useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useTheme } from '../../context/themeStore'
import { formatDuration } from '../../utils/dateUtils'
import { EmptyState } from '../common/EmptyState'
import { Card } from '../ui/Card'

function CapacityTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null
  const row = payload[0]?.payload

  return (
    <div className="ff-popover rounded-xl px-3 py-2.5 text-xs">
      <p className="mb-1.5 font-semibold text-[var(--ff-text-primary)]">
        {row.label} ({row.weekday}) {row.isToday ? '· Today' : ''}
      </p>
      <div className="space-y-1 text-[11px]">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--ff-text-secondary)]">Workload</span>
          <span className="font-semibold tabular-nums text-[var(--ff-text-primary)]">
            {formatDuration(row.estimatedWorkloadMinutes)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[var(--ff-text-secondary)]">Available</span>
          <span className="font-semibold tabular-nums text-[var(--ff-accent-secondary-text)]">
            {formatDuration(row.availableCapacityMinutes)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-[var(--ff-border-soft)] pt-1">
          <span className="text-[var(--ff-text-secondary)]">Status</span>
          <span
            className={`font-semibold ${
              row.riskLevel === 'Overloaded'
                ? 'text-[var(--ff-danger)]'
                : row.riskLevel === 'High Workload'
                  ? 'text-[var(--ff-warning)]'
                  : 'text-[var(--ff-success)]'
            }`}
          >
            {row.riskLevel} ({row.utilizationPercent}%)
          </span>
        </div>
      </div>
    </div>
  )
}

function CategoryTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null
  const row = payload[0]?.payload
  return (
    <div className="ff-popover rounded-xl px-3 py-2 text-xs">
      <p className="font-semibold text-[var(--ff-text-primary)]">
        {row.category}
      </p>
      <p className="mt-1 text-[11px] text-[var(--ff-text-secondary)]">
        {formatDuration(row.estimatedMinutes)} · {row.taskCount}{' '}
        {row.taskCount === 1 ? 'task' : 'tasks'}
      </p>
    </div>
  )
}

export function WorkloadCharts({ daily, forecastDays, byCategory }) {
  const { isDark } = useTheme()
  const [rangeTab, setRangeTab] = useState('week')

  const sourceDays = rangeTab === 'forecast' ? forecastDays : daily
  const chartData = sourceDays.map((d) => ({
    ...d,
    workloadHours: Number((d.estimatedWorkloadMinutes / 60).toFixed(2)),
    capacityHours: Number((d.availableCapacityMinutes / 60).toFixed(2)),
  }))

  const categoryData = byCategory.map((c) => ({
    ...c,
    hours: Number((c.estimatedMinutes / 60).toFixed(2)),
  }))

  const palette = isDark
    ? {
        grid: 'rgba(155, 164, 190, 0.12)',
        tick: '#9BA4BE',
        cursor: 'rgba(121, 91, 255, 0.08)',
        capacity: 'rgba(55, 185, 233, 0.38)',
        balanced: '#795BFF',
        high: '#F5A442',
        overloaded: '#F16B78',
        category: '#795BFF',
      }
    : {
        grid: 'rgba(105, 113, 138, 0.15)',
        tick: '#5E6680',
        cursor: 'rgba(121, 91, 255, 0.06)',
        capacity: 'rgba(21, 155, 200, 0.36)',
        balanced: '#795BFF',
        high: '#C98224',
        overloaded: '#D94F63',
        category: '#795BFF',
      }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Daily Workload vs Available Capacity */}
      <Card className="flex flex-col p-5 sm:p-6 lg:col-span-8">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
              Workload vs. Available Capacity
            </h3>
            <p className="text-[11px] text-[var(--ff-text-secondary)]">
              Estimated active effort compared with your working hours (hours)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--ff-text-secondary)]">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: palette.capacity }}
                />
                Capacity
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: palette.balanced }}
                />
                Workload
              </span>
            </div>

            <div
              role="group"
              aria-label="Workload chart range"
              className="inline-flex rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-input)] p-0.5"
            >
              <button
                type="button"
                onClick={() => setRangeTab('week')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  rangeTab === 'week'
                    ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                    : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
                }`}
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setRangeTab('forecast')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  rangeTab === 'forecast'
                    ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                    : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
                }`}
              >
                Next Week
              </button>
            </div>
          </div>
        </div>

        <div className="h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
              barGap={4}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={palette.grid}
              />
              <XAxis
                dataKey="weekday"
                axisLine={false}
                tickLine={false}
                tick={{ fill: palette.tick, fontSize: 11 }}
              />
              <YAxis
                width={38}
                axisLine={false}
                tickLine={false}
                tick={{ fill: palette.tick, fontSize: 11 }}
                tickFormatter={(v) => `${v}h`}
              />
              <Tooltip
                cursor={{ fill: palette.cursor, radius: 6 }}
                content={<CapacityTooltip />}
              />
              <Bar
                dataKey="capacityHours"
                name="Capacity"
                fill={palette.capacity}
                radius={[5, 5, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="workloadHours"
                name="Workload"
                radius={[5, 5, 0, 0]}
                isAnimationActive={false}
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.date}
                    fill={
                      entry.riskLevel === 'Overloaded'
                        ? palette.overloaded
                        : entry.riskLevel === 'High Workload'
                          ? palette.high
                          : palette.balanced
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Workload by Category */}
      <Card className="flex flex-col p-5 sm:p-6 lg:col-span-4">
        <div className="mb-4">
          <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
            By Category
          </h3>
          <p className="text-[11px] text-[var(--ff-text-secondary)]">
            Estimated active effort (hours)
          </p>
        </div>

        {categoryData.length === 0 ? (
          <div className="flex flex-1 items-center justify-center py-4">
            <EmptyState
              icon={Layers}
              title="No active tasks"
              description="Add tasks with duration estimates to see category distribution."
            />
          </div>
        ) : (
          <div className="h-[260px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={categoryData}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 6, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={palette.grid}
                />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  tickFormatter={(v) => `${v}h`}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={68}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: palette.cursor, radius: 6 }}
                  content={<CategoryTooltip />}
                />
                <Bar
                  dataKey="hours"
                  fill={palette.category}
                  radius={[0, 6, 6, 0]}
                  barSize={20}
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

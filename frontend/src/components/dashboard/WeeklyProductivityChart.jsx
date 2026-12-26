import { BarChart3 } from 'lucide-react'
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
import { useFocusFlow } from '../../context/focusFlowStore'
import { useTheme } from '../../context/themeStore'
import { EmptyState } from '../common/EmptyState'
import { Card } from '../ui/Card'

function CustomTooltip({ active, payload, label, mode }) {
  if (!active || !payload || payload.length === 0) return null
  const row = payload[0]?.payload

  return (
    <div className="ff-popover rounded-xl px-3.5 py-2.5 text-xs">
      <p className="mb-1.5 font-semibold text-[var(--ff-text-primary)]">
        {row?.label || label} {row?.isToday ? '· Today' : ''}
      </p>
      {mode === 'hours' ? (
        <div className="space-y-1 text-[11px]">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--ff-text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ff-chart-focus)]" />
              Scheduled Focus
            </span>
            <span className="font-semibold tabular-nums text-[var(--ff-text-primary)]">
              {row.deepFocus}h
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--ff-text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ff-chart-meetings)]" />
              Meetings
            </span>
            <span className="font-semibold tabular-nums text-[var(--ff-text-primary)]">
              {row.meetings}h
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-1 text-[11px]">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--ff-text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ff-chart-completed)]" />
              Completed
            </span>
            <span className="font-semibold tabular-nums text-[var(--ff-text-primary)]">
              {row.tasksCompleted}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--ff-text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ff-chart-focus)]" />
              Planned
            </span>
            <span className="font-semibold tabular-nums text-[var(--ff-text-primary)]">
              {row.tasksPlanned}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function WeekdayTick({ x, y, payload, weeklyData, isDark }) {
  const row = weeklyData.find((d) => d.day === payload.value)
  const isToday = Boolean(row?.isToday)
  const defaultFill = isDark ? '#9BA4BE' : '#5E6680'
  const todayFill = isDark ? '#37B9E9' : '#5E3FE8'

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={14}
        textAnchor="middle"
        fill={isToday ? todayFill : defaultFill}
        fontSize={12}
        fontWeight={isToday ? 700 : 500}
      >
        {payload.value}
      </text>
    </g>
  )
}

export function WeeklyProductivityChart() {
  const { weeklyData } = useFocusFlow()
  const { isDark } = useTheme()
  const [chartMode, setChartMode] = useState('hours')

  const todayRow = weeklyData.find((d) => d.isToday) || null
  const hasHours = weeklyData.some((d) => d.deepFocus > 0 || d.meetings > 0)
  const hasTasks = weeklyData.some((d) => d.tasksPlanned > 0 || d.tasksCompleted > 0)
  const hasChartData = chartMode === 'hours' ? hasHours : hasTasks

  const palette = isDark
    ? {
        grid: 'rgba(155, 164, 190, 0.12)',
        tick: '#9BA4BE',
        cursor: 'rgba(121, 91, 255, 0.08)',
        focus: '#795BFF',
        focusToday: '#9279FF',
        focusWeekend: 'rgba(121, 91, 255, 0.42)',
        meetings: '#37B9E9',
        todayRing: '#37B9E9',
        planned: 'rgba(121, 91, 255, 0.45)',
        completed: '#27C990',
        barGapStroke: '#1D233A',
      }
    : {
        grid: 'rgba(105, 113, 138, 0.15)',
        tick: '#5E6680',
        cursor: 'rgba(121, 91, 255, 0.06)',
        focus: '#795BFF',
        focusToday: '#6140EE',
        focusWeekend: 'rgba(121, 91, 255, 0.36)',
        meetings: '#159BC8',
        todayRing: '#159BC8',
        planned: 'rgba(121, 91, 255, 0.36)',
        completed: '#159D70',
        barGapStroke: '#FFFFFF',
      }

  const todayBadge = todayRow
    ? chartMode === 'hours'
      ? `${(todayRow.deepFocus + todayRow.meetings).toFixed(1)}h`
      : `${todayRow.tasksCompleted}/${todayRow.tasksPlanned}`
    : '0h'

  return (
    <Card className="flex h-full flex-col justify-between p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
            Weekly Activity
          </h3>
          {todayRow && (
            <span className="rounded-md bg-[var(--ff-accent-secondary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)]">
              Today: {todayBadge}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--ff-text-secondary)]">
            {chartMode === 'hours' ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: palette.focus }}
                  />
                  Focus
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: palette.meetings }}
                  />
                  Meetings
                </span>
              </>
            ) : (
              <>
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
                    style={{ backgroundColor: palette.focus }}
                  />
                  Planned
                </span>
              </>
            )}
          </div>

          <div
            className="inline-flex rounded-xl border border-[var(--ff-border)] bg-[var(--ff-bg-input)] p-0.5"
            role="group"
            aria-label="Chart metric mode"
          >
            <button
              type="button"
              onClick={() => setChartMode('hours')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                chartMode === 'hours'
                  ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                  : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
              }`}
            >
              Scheduled Hours
            </button>
            <button
              type="button"
              onClick={() => setChartMode('tasks')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                chartMode === 'tasks'
                  ? 'bg-[var(--ff-bg-card)] text-[var(--ff-text-primary)] shadow-sm'
                  : 'text-[var(--ff-text-secondary)] hover:text-[var(--ff-text-primary)]'
              }`}
            >
              Task Trends
            </button>
          </div>
        </div>
      </div>

      {!hasChartData ? (
        <div className="flex flex-1 items-center justify-center py-6">
          <EmptyState
            icon={BarChart3}
            title={
              chartMode === 'hours'
                ? 'No scheduled blocks this week'
                : 'No task activity this week'
            }
            description={
              chartMode === 'hours'
                ? 'Schedule tasks or meetings in Smart Planner to visualize your weekly hours.'
                : 'Complete or schedule tasks to track weekly task trends.'
            }
          />
        </div>
      ) : (
        <div className="h-[255px] w-full min-w-0 sm:h-[275px]">
          <ResponsiveContainer width="100%" height="100%">
            {chartMode === 'hours' ? (
              <BarChart
                data={weeklyData}
                margin={{ top: 10, right: 8, left: 0, bottom: 4 }}
                barSize={28}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={palette.grid}
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  tick={<WeekdayTick weeklyData={weeklyData} isDark={isDark} />}
                />
                <YAxis
                  width={42}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                  tickFormatter={(val) => `${val}h`}
                />
                <Tooltip
                  cursor={{ fill: palette.cursor, radius: 8 }}
                  content={<CustomTooltip mode="hours" />}
                />
                <Bar
                  dataKey="deepFocus"
                  stackId="activity"
                  radius={[4, 4, 6, 6]}
                  strokeWidth={1.5}
                  isAnimationActive={false}
                >
                  {weeklyData.map((entry) => (
                    <Cell
                      key={`focus-${entry.date}`}
                      fill={
                        entry.isToday
                          ? palette.focusToday
                          : !entry.isWorkingDay
                            ? palette.focusWeekend
                            : palette.focus
                      }
                      stroke={
                        entry.isToday
                          ? palette.todayRing
                          : palette.barGapStroke
                      }
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="meetings"
                  stackId="activity"
                  fill={palette.meetings}
                  radius={[6, 6, 2, 2]}
                  stroke={palette.barGapStroke}
                  strokeWidth={1.5}
                  isAnimationActive={false}
                />
              </BarChart>
            ) : (
              <BarChart
                data={weeklyData}
                margin={{ top: 10, right: 8, left: 0, bottom: 4 }}
                barGap={5}
                barSize={15}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={palette.grid}
                />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  tick={<WeekdayTick weeklyData={weeklyData} isDark={isDark} />}
                />
                <YAxis
                  width={34}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                  tick={{ fill: palette.tick, fontSize: 11 }}
                />
                <Tooltip
                  cursor={{ fill: palette.cursor, radius: 8 }}
                  content={<CustomTooltip mode="tasks" />}
                />
                <Bar
                  dataKey="tasksPlanned"
                  name="Planned"
                  fill={palette.planned}
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="tasksCompleted"
                  name="Completed"
                  fill={palette.completed}
                  radius={[6, 6, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  )
}

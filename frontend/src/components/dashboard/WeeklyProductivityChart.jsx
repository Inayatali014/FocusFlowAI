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
import { Card } from '../ui/Card'

function CustomTooltip({ active, payload, label, mode }) {
  if (!active || !payload || payload.length === 0) return null
  const row = payload[0]?.payload

  return (
    <div className="ff-popover rounded-xl px-3.5 py-2.5 text-xs">
      <p className="mb-1.5 font-semibold text-[var(--ff-text-primary)]">
        {label} {row?.isToday ? '· Today' : ''}
      </p>
      {mode === 'hours' ? (
        <div className="space-y-1 text-[11px]">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--ff-text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ff-chart-focus)]" />
              Deep Focus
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
          <div className="mt-1 flex items-center justify-between gap-4 border-t border-[var(--ff-border-soft)] pt-1">
            <span className="text-[var(--ff-text-secondary)]">Total</span>
            <span className="font-semibold tabular-nums text-[var(--ff-accent-secondary-text)]">
              {(row.deepFocus + row.meetings).toFixed(1)}h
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
              {row.tasksCompleted} tasks
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[var(--ff-text-secondary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--ff-chart-focus)]" />
              Planned
            </span>
            <span className="font-semibold tabular-nums text-[var(--ff-text-primary)]">
              {row.tasksPlanned} tasks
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

  const todayRow = weeklyData.find((d) => d.isToday) || weeklyData[4]
  const todayTotalHours = (todayRow.deepFocus + todayRow.meetings).toFixed(1)

  const palette = isDark
    ? {
        grid: 'rgba(155, 164, 190, 0.12)',
        tick: '#9BA4BE',
        cursor: 'rgba(121, 91, 255, 0.08)',
        focus: '#795BFF',
        focusToday: '#9279FF',
        focusWeekend: 'rgba(121, 91, 255, 0.42)',
        meetings: '#37B9E9',
        meetingsWeekend: 'rgba(55, 185, 233, 0.45)',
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
        meetingsWeekend: 'rgba(21, 155, 200, 0.38)',
        todayRing: '#159BC8',
        planned: 'rgba(121, 91, 255, 0.36)',
        completed: '#159D70',
        barGapStroke: '#FFFFFF',
      }

  return (
    <Card className="flex h-full flex-col justify-between p-5 sm:p-6">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-base font-semibold text-[var(--ff-text-primary)]">
            Weekly Activity
          </h3>
          <span className="rounded-md bg-[var(--ff-accent-secondary-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--ff-accent-secondary-text)]">
            Today: {chartMode === 'hours' ? `${todayTotalHours}h` : `${todayRow.tasksCompleted}/${todayRow.tasksPlanned}`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Compact Legend */}
          <div className="flex items-center gap-3 text-[11px] font-medium text-[var(--ff-text-secondary)]">
            {chartMode === 'hours' ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: palette.focus }}
                  />
                  Deep Focus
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

          {/* View Toggle */}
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
              Focus Hours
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
                domain={[0, 8]}
                ticks={[0, 2, 4, 6, 8]}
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
                {weeklyData.map((entry) => {
                  const isWeekend = entry.day === 'Sat' || entry.day === 'Sun'
                  return (
                    <Cell
                      key={`focus-${entry.day}`}
                      fill={
                        entry.isToday
                          ? palette.focusToday
                          : isWeekend
                            ? palette.focusWeekend
                            : palette.focus
                      }
                      stroke={
                        entry.isToday
                          ? palette.todayRing
                          : palette.barGapStroke
                      }
                    />
                  )
                })}
              </Bar>
              <Bar
                dataKey="meetings"
                stackId="activity"
                radius={[6, 6, 2, 2]}
                strokeWidth={1.5}
                isAnimationActive={false}
              >
                {weeklyData.map((entry) => {
                  const isWeekend = entry.day === 'Sat' || entry.day === 'Sun'
                  return (
                    <Cell
                      key={`meetings-${entry.day}`}
                      fill={
                        isWeekend ? palette.meetingsWeekend : palette.meetings
                      }
                      stroke={
                        entry.isToday && entry.meetings > 0
                          ? palette.todayRing
                          : palette.barGapStroke
                      }
                    />
                  )
                })}
              </Bar>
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
                radius={[6, 6, 0, 0]}
                isAnimationActive={false}
              >
                {weeklyData.map((entry) => (
                  <Cell
                    key={`completed-${entry.day}`}
                    fill={palette.completed}
                    stroke={entry.isToday ? palette.todayRing : 'none'}
                    strokeWidth={entry.isToday ? 1.5 : 0}
                  />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

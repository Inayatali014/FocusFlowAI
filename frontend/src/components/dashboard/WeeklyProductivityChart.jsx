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
import { Card } from '../ui/Card'

function CustomTooltip({ active, payload, label, mode }) {
  if (!active || !payload || payload.length === 0) return null
  const row = payload[0]?.payload

  return (
    <div className="rounded-xl border border-[#303750] bg-[#14182B]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-md">
      <p className="mb-1.5 font-semibold text-[#F5F6FC]">
        {label} {row?.isToday ? '(Today)' : ''}
      </p>
      {mode === 'hours' ? (
        <div className="space-y-1 text-[11px]">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#9BA4BE]">
              <span className="h-2 w-2 rounded-full bg-[#795BFF]" />
              Deep Focus
            </span>
            <span className="font-semibold text-[#F5F6FC]">
              {row.deepFocus}h
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#9BA4BE]">
              <span className="h-2 w-2 rounded-full bg-[#37B9E9]" />
              Meetings
            </span>
            <span className="font-semibold text-[#F5F6FC]">
              {row.meetings}h
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-4 border-t border-[#303750]/80 pt-1">
            <span className="text-[#9BA4BE]">Total Activity</span>
            <span className="font-semibold text-[#37B9E9]">
              {(row.deepFocus + row.meetings).toFixed(1)}h
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-1 text-[11px]">
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#9BA4BE]">
              <span className="h-2 w-2 rounded-full bg-[#27C990]" />
              Completed
            </span>
            <span className="font-semibold text-[#F5F6FC]">
              {row.tasksCompleted} tasks
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-[#9BA4BE]">
              <span className="h-2 w-2 rounded-full bg-[#795BFF]" />
              Planned
            </span>
            <span className="font-semibold text-[#F5F6FC]">
              {row.tasksPlanned} tasks
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

export function WeeklyProductivityChart() {
  const { weeklyData } = useFocusFlow()
  const [chartMode, setChartMode] = useState('hours')

  const todayRow = weeklyData.find((d) => d.isToday) || weeklyData[4]
  const todayTotalHours = (todayRow.deepFocus + todayRow.meetings).toFixed(1)

  return (
    <Card className="flex h-full flex-col justify-between p-5 sm:p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h3 className="text-base font-semibold text-[#F5F6FC]">
              Weekly Activity
            </h3>
            <span className="rounded-md border border-[#37B9E9]/30 bg-[#37B9E9]/10 px-2 py-0.5 text-[11px] font-semibold text-[#37B9E9]">
              Today: {todayTotalHours}h
            </span>
          </div>
          <p className="mt-1 text-xs text-[#9BA4BE]">
            {chartMode === 'hours'
              ? 'Deep focus hours vs. collaborative meetings'
              : 'Daily task completion trends vs. planned capacity'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Legend */}
          <div className="flex items-center gap-3 text-[11px] text-[#9BA4BE]">
            {chartMode === 'hours' ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#795BFF]" />
                  Deep Focus
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#37B9E9]" />
                  Meetings
                </span>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#27C990]" />
                  Completed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#795BFF]" />
                  Planned
                </span>
              </>
            )}
          </div>

          {/* View Toggle */}
          <div
            className="inline-flex rounded-xl border border-[#303750] bg-[#101322] p-0.5"
            role="group"
            aria-label="Chart metric mode"
          >
            <button
              type="button"
              onClick={() => setChartMode('hours')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                chartMode === 'hours'
                  ? 'bg-[#1D233A] text-[#F5F6FC]'
                  : 'text-[#9BA4BE] hover:text-[#F5F6FC]'
              }`}
            >
              Focus Hours
            </button>
            <button
              type="button"
              onClick={() => setChartMode('tasks')}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition ${
                chartMode === 'tasks'
                  ? 'bg-[#1D233A] text-[#F5F6FC]'
                  : 'text-[#9BA4BE] hover:text-[#F5F6FC]'
              }`}
            >
              Task Trends
            </button>
          </div>
        </div>
      </div>

      <div className="h-[250px] w-full min-w-0 sm:h-[270px]">
        <ResponsiveContainer width="100%" height="100%">
          {chartMode === 'hours' ? (
            <BarChart
              data={weeklyData}
              margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
              barSize={32}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#303750"
                strokeOpacity={0.35}
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9BA4BE', fontSize: 12 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9BA4BE', fontSize: 11 }}
                tickFormatter={(val) => `${val}h`}
              />
              <Tooltip
                cursor={{ fill: 'rgba(121, 91, 255, 0.06)', radius: 8 }}
                content={<CustomTooltip mode="hours" />}
              />
              <Bar
                dataKey="deepFocus"
                stackId="activity"
                radius={[6, 6, 6, 6]}
              >
                {weeklyData.map((entry) => (
                  <Cell
                    key={`focus-${entry.day}`}
                    fill={
                      entry.isToday
                        ? '#8C73FF'
                        : entry.day === 'Sat' || entry.day === 'Sun'
                          ? 'rgba(121, 91, 255, 0.45)'
                          : '#795BFF'
                    }
                    stroke={entry.isToday ? '#37B9E9' : 'none'}
                    strokeWidth={entry.isToday ? 1.5 : 0}
                  />
                ))}
              </Bar>
              <Bar
                dataKey="meetings"
                stackId="activity"
                fill="#37B9E9"
                radius={[8, 8, 2, 2]}
              />
            </BarChart>
          ) : (
            <BarChart
              data={weeklyData}
              margin={{ top: 12, right: 8, left: -18, bottom: 0 }}
              barGap={6}
              barSize={16}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#303750"
                strokeOpacity={0.35}
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#9BA4BE', fontSize: 12 }}
                dy={6}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                tick={{ fill: '#9BA4BE', fontSize: 11 }}
              />
              <Tooltip
                cursor={{ fill: 'rgba(55, 185, 233, 0.06)', radius: 8 }}
                content={<CustomTooltip mode="tasks" />}
              />
              <Bar
                dataKey="tasksPlanned"
                name="Planned"
                fill="#795BFF"
                fillOpacity={0.45}
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="tasksCompleted"
                name="Completed"
                fill="#27C990"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </Card>
  )
}

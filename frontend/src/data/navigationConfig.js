export const NAVIGATION_MODULES = [
  {
    id: 'overview',
    title: 'Overview Dashboard',
    navLabel: 'Overview',
    pageTitle: 'Overview',
    path: '/',
    iconName: 'LayoutGrid',
    purpose:
      'Unified executive command center combining daily focus capacity, task throughput, live schedule blocks, and AI-guided prioritization.',
    plannedFeatures: [
      'Real-time productivity telemetry and cognitive peak alignment',
      'Weekly deep-focus vs. meeting distribution analytics',
      'AI-recommended next task and focus block enforcement',
    ],
  },
  {
    id: 'tasks',
    title: 'Smart Task Management',
    navLabel: 'Smart Tasks',
    pageTitle: 'Smart Task Management',
    path: '/tasks',
    iconName: 'CheckSquare',
    purpose:
      'AI-assisted task backlog with automated effort estimation, priority scoring, dependency detection, and smart list views.',
    plannedFeatures: [
      'Kanban, list, and priority matrix views with bulk actions',
      'AI task breakdown into actionable 25–60 minute subtasks',
      'Automatic deadline risk tagging and effort calibration',
    ],
  },
  {
    id: 'planner',
    title: 'Smart Planner',
    navLabel: 'Smart Planner',
    pageTitle: 'Smart Planner',
    path: '/planner',
    iconName: 'Calendar',
    purpose:
      'Intelligent time-blocking engine that protects deep-work windows around meetings, energy peaks, and shifting deadlines.',
    plannedFeatures: [
      'Drag-and-drop daily and weekly calendar time-blocking',
      'One-click AI auto-scheduling for unscheduled high-impact tasks',
      'Calendar sync with Google Calendar and Outlook buffers',
    ],
  },
  {
    id: 'insights',
    title: 'Productivity Intelligence',
    navLabel: 'Productivity Insights',
    pageTitle: 'Productivity Intelligence',
    path: '/insights',
    iconName: 'TrendingUp',
    purpose:
      'Deep behavioral analytics revealing peak cognitive hours, context-switching cost, and long-term execution velocity.',
    plannedFeatures: [
      '30/90-day focus consistency heatmaps and velocity trends',
      'Meeting-to-maker time ratio and fragmentation diagnostics',
      'Estimation accuracy tracking across task categories',
    ],
  },
  {
    id: 'coach',
    title: 'AI Productivity Coach',
    navLabel: 'AI Productivity Coach',
    pageTitle: 'AI Productivity Coach',
    path: '/coach',
    iconName: 'Sparkles',
    purpose:
      'Conversational planning partner that conducts morning briefings, resolves schedule conflicts, and suggests sustainable work habits.',
    plannedFeatures: [
      'Interactive daily planning & end-of-day reflection check-ins',
      'Personalized habit experiments based on focus telemetry',
      'Context-aware rescheduling suggestions when priorities shift',
    ],
  },
  {
    id: 'workload',
    title: 'Workload Intelligence',
    navLabel: 'Workload Intelligence',
    pageTitle: 'Workload Intelligence',
    path: '/workload',
    iconName: 'BarChart3',
    purpose:
      'Proactive capacity forecasting and burnout risk detection across upcoming sprints, deadlines, and meeting load.',
    plannedFeatures: [
      '7-day capacity vs. committed effort overload alerts',
      'Burnout risk index based on after-hours work & fragmentation',
      'Smart scope deferral recommendations for overcommitted days',
    ],
  },
]

const EXTRA_PAGE_TITLES = {
  '/profile': {
    id: 'profile',
    title: 'User Profile',
    pageTitle: 'User Profile',
    path: '/profile',
  },
}

export function getModuleByPathname(pathname) {
  return (
    NAVIGATION_MODULES.find((item) => item.path === pathname) ||
    EXTRA_PAGE_TITLES[pathname] ||
    NAVIGATION_MODULES[0]
  )
}

export const LANDING_NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Modules', href: '#modules' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Benefits', href: '#benefits' },
]

export const INTRO_HIGHLIGHTS = [
  {
    id: 'connected',
    title: 'One Connected Workspace',
    description:
      'Replace disconnected task lists, calendars, and notes with a single workspace where priorities automatically inform your schedule.',
    iconName: 'Layers',
  },
  {
    id: 'focused',
    title: 'Protected Deep Work',
    description:
      'Reserve your highest-energy hours for meaningful work while keeping meetings and quick tasks neatly grouped.',
    iconName: 'Target',
  },
  {
    id: 'balanced',
    title: 'Sustainable Pace',
    description:
      'See committed effort alongside your real daily capacity so you can plan realistically before overcommitting.',
    iconName: 'Scale',
  },
]

export const CORE_MODULES = [
  {
    id: 'tasks',
    title: 'Smart Task Management',
    iconName: 'CheckSquare',
    description:
      'Organize your backlog with structured priorities, clear due dates, and realistic effort estimates so important work never slips through.',
    highlights: [
      'Priority scoring and deadline tracking',
      'Actionable task breakdown and smart views',
      'Clear status visibility across active work',
    ],
    accent: 'violet',
  },
  {
    id: 'planner',
    title: 'Smart Planner',
    iconName: 'Calendar',
    description:
      'Turn priorities into a realistic daily plan by protecting deep-work windows around meetings, energy peaks, and changing deadlines.',
    highlights: [
      'Structured time-blocking for deep work',
      'Meeting-aware schedule organization',
      'Flexible blocks that adapt as priorities shift',
    ],
    accent: 'sky',
  },
  {
    id: 'insights',
    title: 'Productivity Intelligence',
    iconName: 'TrendingUp',
    description:
      'Understand how your week actually unfolds with clear views of focus time, meeting load, and task completion patterns.',
    highlights: [
      'Deep focus vs. meeting balance tracking',
      'Peak-hour and consistency visibility',
      'Effort estimate vs. completion awareness',
    ],
    accent: 'success',
  },
  {
    id: 'coach',
    title: 'AI Productivity Coach',
    iconName: 'Sparkles',
    description:
      'Receive practical daily recommendations on what to work on next, when to protect focus blocks, and how to refine everyday habits.',
    highlights: [
      'Next-task prioritization guidance',
      'Actionable focus-block suggestions',
      'Thoughtful planning and reflection prompts',
    ],
    accent: 'violet',
  },
  {
    id: 'workload',
    title: 'Workload Intelligence',
    iconName: 'BarChart3',
    description:
      'Spot heavy days early by comparing committed effort against available capacity so you can rebalance scope with confidence.',
    highlights: [
      'Capacity vs. commitment visibility',
      'Early overload and risk indicators',
      'Calmer pacing across sprints and deadlines',
    ],
    accent: 'warning',
  },
]

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Capture & Prioritize',
    moduleLabel: 'Smart Task Management',
    description:
      'Add tasks with priorities, due dates, and estimated effort so everything competing for your attention sits in one clear queue.',
  },
  {
    step: '02',
    title: 'Shape Your Schedule',
    moduleLabel: 'Smart Planner',
    description:
      'Arrange high-priority work into protected focus blocks aligned around meetings and your strongest hours of the day.',
  },
  {
    step: '03',
    title: 'Review Real Patterns',
    moduleLabel: 'Productivity Intelligence',
    description:
      'See where your hours actually go—comparing deep focus against meetings and planned tasks against completed work.',
  },
  {
    step: '04',
    title: 'Adjust & Stay Balanced',
    moduleLabel: 'AI Coach & Workload Intelligence',
    description:
      'Use guided recommendations and workload visibility to decide what comes next and keep upcoming days manageable.',
  },
]

export const BENEFITS_LIST = [
  {
    id: 'organization',
    title: 'Better Organization',
    description:
      'Keep tasks, deadlines, schedules, and priorities in one structured system instead of scattering context across separate tools.',
    iconName: 'FolderKanban',
  },
  {
    id: 'focus',
    title: 'Improved Focus',
    description:
      'Minimize decision fatigue with clear next-step guidance and dedicated deep-work blocks that keep attention on one priority at a time.',
    iconName: 'Focus',
  },
  {
    id: 'planning',
    title: 'Informed Planning',
    description:
      'Make daily and weekly decisions using visible task effort, meeting load, and activity trends rather than guesswork.',
    iconName: 'Compass',
  },
  {
    id: 'balance',
    title: 'Balanced Workloads',
    description:
      'Recognize overcommitted days before deadlines collide, making it easier to defer low-impact work and maintain a steady pace.',
    iconName: 'ShieldCheck',
  },
]

export const PREVIEW_WEEKLY_DATA = [
  { day: 'Mon', deepFocus: 3.8, meetings: 1.4, isToday: false },
  { day: 'Tue', deepFocus: 4.5, meetings: 1.6, isToday: false },
  { day: 'Wed', deepFocus: 3.2, meetings: 2.0, isToday: false },
  { day: 'Thu', deepFocus: 4.6, meetings: 1.3, isToday: false },
  { day: 'Fri', deepFocus: 3.5, meetings: 1.0, isToday: true },
]

export const PREVIEW_SCHEDULE = [
  {
    time: '09:00',
    title: 'API Architecture Spec',
    subtitle: 'Deep Focus Block',
    priority: 'High',
    status: 'Active',
    progress: 65,
  },
  {
    time: '11:00',
    title: 'Product & Design Sync',
    subtitle: 'Team Meeting',
    priority: 'Medium',
    status: 'Upcoming',
    progress: 0,
  },
  {
    time: '13:30',
    title: 'Q4 Roadmap Metrics',
    subtitle: 'Auto-scheduled',
    priority: 'High',
    status: 'AI Block',
    progress: 30,
  },
]

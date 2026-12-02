import type {
  DashboardLayout,
  FocusSession,
  Goal,
  Habit,
  HabitLog,
  HourlyStabilityPoint,
  Note,
  NotificationItem,
  Profile,
  Project,
  Task,
  TeamActivityItem,
  TimelineEvent,
  Workspace,
  WorkspaceMember,
} from "@/types/moment";

export const DEMO_TODAY = "2026-10-07";

export const DEMO_PROFILE: Profile = {
  id: "demo-user-1",
  email: "kate@moment.app",
  fullName: "Kate Schowalter",
  initials: "KS",
  roleTitle: "Product Architect",
  timezone: "America/New_York",
  attentionImageUrl: null,
};

export const DEMO_WORKSPACES: Workspace[] = [
  {
    id: "ws-personal",
    name: "Personal Studio",
    slug: "personal-studio",
    type: "personal",
    ownerId: "demo-user-1",
  },
  {
    id: "ws-northstar",
    name: "Northstar Design",
    slug: "northstar-design",
    type: "team",
    ownerId: "demo-user-1",
  },
];

export const DEMO_MEMBERS: WorkspaceMember[] = [
  {
    id: "m-1",
    workspaceId: "ws-northstar",
    name: "Kate Schowalter",
    initials: "KS",
    role: "Owner",
    accent: "#E8A93A",
    online: true,
  },
  {
    id: "m-2",
    workspaceId: "ws-northstar",
    name: "Marcus Chen",
    initials: "MC",
    role: "Editor",
    accent: "#4FD6A5",
    online: true,
  },
  {
    id: "m-3",
    workspaceId: "ws-northstar",
    name: "Elena Rostova",
    initials: "ER",
    role: "Member",
    accent: "#6F8CFF",
    online: false,
  },
  {
    id: "m-4",
    workspaceId: "ws-northstar",
    name: "Julian Park",
    initials: "JP",
    role: "Member",
    accent: "#E86FA8",
    online: true,
  },
];

export const DEMO_PROJECTS: Project[] = [
  {
    id: "proj-1",
    workspaceId: "ws-personal",
    title: "Solstice Design System",
    description:
      "Unify surface elevation tokens, glass borders, and motion springs across core surfaces.",
    status: "active",
    color: "#E8A93A",
    startDate: "2026-09-18",
    dueDate: "2026-10-24",
    progress: 72,
    leadInitials: "KS",
  },
  {
    id: "proj-2",
    workspaceId: "ws-personal",
    title: "Q4 Architecture Review",
    description:
      "Audit latency budgets, query indexing, and clean handoff documentation.",
    status: "active",
    color: "#4FD6A5",
    startDate: "2026-10-01",
    dueDate: "2026-11-05",
    progress: 45,
    leadInitials: "KS",
  },
  {
    id: "proj-3",
    workspaceId: "ws-personal",
    title: "Annual Field Journal",
    description:
      "Curate quiet reading notes, essays, and studio reflections for winter print.",
    status: "planned",
    color: "#6F8CFF",
    startDate: "2026-10-12",
    dueDate: "2026-12-01",
    progress: 20,
    leadInitials: "KS",
  },
  {
    id: "proj-4",
    workspaceId: "ws-northstar",
    title: "Atlas Mobile Release",
    description:
      "Responsive timeline views, haptic feedback polish, and offline sync verification.",
    status: "active",
    color: "#E86FA8",
    startDate: "2026-09-22",
    dueDate: "2026-10-30",
    progress: 64,
    leadInitials: "MC",
  },
];

export const DEMO_TASKS: Task[] = [
  {
    id: "task-1",
    workspaceId: "ws-personal",
    projectId: "proj-1",
    title: "Plan Weekly Routine",
    description: "Map deep focus windows and recurring client reviews for October.",
    status: "done",
    priority: "low",
    dueDate: DEMO_TODAY,
    estimatedMinutes: 90,
    assigneeInitials: "KS",
    isDailyGoal: true,
    completedAt: "2026-10-07T09:40:00Z",
  },
  {
    id: "task-2",
    workspaceId: "ws-personal",
    projectId: "proj-1",
    title: "Finalize glass elevation specs",
    description: "Lock inner top highlight opacity and dark charcoal backdrop values.",
    status: "done",
    priority: "important",
    dueDate: DEMO_TODAY,
    estimatedMinutes: 60,
    assigneeInitials: "KS",
    isDailyGoal: true,
    completedAt: "2026-10-07T10:55:00Z",
  },
  {
    id: "task-3",
    workspaceId: "ws-personal",
    projectId: "proj-2",
    title: "Review Project Materials",
    description: "Walk through engineering specs, schema indexes, and milestone dates.",
    status: "in_progress",
    priority: "important",
    dueDate: DEMO_TODAY,
    estimatedMinutes: 120,
    assigneeInitials: "KS",
    isDailyGoal: true,
  },
  {
    id: "task-4",
    workspaceId: "ws-personal",
    projectId: "proj-1",
    title: "Call With Client",
    description: "Present interactive timeline prototype and confirm delivery window.",
    status: "todo",
    priority: "high",
    dueDate: DEMO_TODAY,
    estimatedMinutes: 75,
    assigneeInitials: "KS",
    isDailyGoal: true,
  },
  {
    id: "task-5",
    workspaceId: "ws-personal",
    projectId: "proj-3",
    title: "Outline quiet morning workflow",
    description: "Draft three-step checklist for distraction-free first focus block.",
    status: "todo",
    priority: "low",
    dueDate: DEMO_TODAY,
    estimatedMinutes: 40,
    assigneeInitials: "KS",
    isDailyGoal: true,
  },
  {
    id: "task-6",
    workspaceId: "ws-personal",
    projectId: "proj-2",
    title: "Benchmark timeline drag spring",
    description: "Ensure 60fps settling across desktop and tablet touch viewports.",
    status: "todo",
    priority: "high",
    dueDate: "2026-10-08",
    estimatedMinutes: 55,
    assigneeInitials: "KS",
  },
  {
    id: "task-7",
    workspaceId: "ws-personal",
    projectId: "proj-1",
    title: "Prepare typography specimen",
    description: "Verify Manrope 300 headings and tabular numerals on stat widgets.",
    status: "in_progress",
    priority: "important",
    dueDate: "2026-10-09",
    estimatedMinutes: 45,
    assigneeInitials: "KS",
  },
  {
    id: "task-8",
    workspaceId: "ws-northstar",
    projectId: "proj-4",
    title: "QA mobile bottom tab transitions",
    description: "Check safe-area padding and shared underline alignment.",
    status: "in_progress",
    priority: "high",
    dueDate: DEMO_TODAY,
    estimatedMinutes: 60,
    assigneeInitials: "MC",
  },
  {
    id: "task-9",
    workspaceId: "ws-northstar",
    projectId: "proj-4",
    title: "Publish release checklist",
    description: "Verify environment config, migrations, and rollback notes.",
    status: "todo",
    priority: "important",
    dueDate: "2026-10-08",
    estimatedMinutes: 45,
    assigneeInitials: "ER",
  },
];

export const DEMO_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "ev-1",
    workspaceId: "ws-personal",
    date: DEMO_TODAY,
    title: "Plan Weekly Routine",
    category: "task",
    priority: "low",
    startHour: 8.0,
    endHour: 11.0,
    icon: "pen",
    notes: "Review calendar blocks, set 3 daily priorities, and clear inbox.",
    completed: true,
  },
  {
    id: "ev-2",
    workspaceId: "ws-personal",
    date: DEMO_TODAY,
    title: "Review Project Materials",
    category: "focus",
    priority: "important",
    startHour: 11.75,
    endHour: 15.5,
    icon: "doc",
    notes: "Deep review of Solstice Design System architecture & Q4 specs.",
    completed: false,
  },
  {
    id: "ev-3",
    workspaceId: "ws-personal",
    date: DEMO_TODAY,
    title: "Call With Client",
    category: "event",
    priority: "high",
    startHour: 16.0,
    endHour: 19.75,
    icon: "user",
    notes: "Stakeholder walkthrough and roadmap sign-off.",
    completed: false,
  },
  {
    id: "ev-4",
    workspaceId: "ws-personal",
    date: "2026-10-08",
    title: "Architecture Deep Work",
    category: "focus",
    priority: "high",
    startHour: 9.0,
    endHour: 12.0,
    icon: "flame",
    notes: "Uninterrupted systems design block.",
  },
  {
    id: "ev-5",
    workspaceId: "ws-personal",
    date: "2026-10-08",
    title: "Midday Walk & Reset",
    category: "break",
    priority: "low",
    startHour: 12.5,
    endHour: 13.5,
    icon: "coffee",
    notes: "Step away from screens.",
  },
  {
    id: "ev-6",
    workspaceId: "ws-personal",
    date: "2026-10-06",
    title: "Design Critique & Sync",
    category: "event",
    priority: "important",
    startHour: 10.0,
    endHour: 12.5,
    icon: "calendar",
    completed: true,
  },
  {
    id: "ev-7",
    workspaceId: "ws-northstar",
    date: DEMO_TODAY,
    title: "Atlas Mobile Polish Sprint",
    category: "focus",
    priority: "high",
    startHour: 9.5,
    endHour: 13.0,
    icon: "flame",
  },
  {
    id: "ev-8",
    workspaceId: "ws-northstar",
    date: DEMO_TODAY,
    title: "Team Alignment Call",
    category: "event",
    priority: "important",
    startHour: 15.0,
    endHour: 17.0,
    icon: "user",
  },
];

export const DEMO_FOCUS_SESSIONS: FocusSession[] = [
  {
    id: "fs-1",
    workspaceId: "ws-personal",
    date: DEMO_TODAY,
    taskId: "task-2",
    label: "Glass Elevation & Token Audit",
    plannedMinutes: 50,
    durationSeconds: 3000, // 50m
    pauseCount: 0,
    interruptionCount: 0,
    startedAt: "2026-10-07T09:05:00Z",
    completed: true,
  },
  {
    id: "fs-2",
    workspaceId: "ws-personal",
    date: DEMO_TODAY,
    taskId: "task-3",
    label: "Review Project Materials",
    plannedMinutes: 45,
    durationSeconds: 2100, // 35m -> total 85m = 1h 25m
    pauseCount: 1,
    interruptionCount: 1,
    startedAt: "2026-10-07T11:15:00Z",
    completed: true,
  },
  {
    id: "fs-3",
    workspaceId: "ws-personal",
    date: "2026-10-06",
    taskId: "task-1",
    label: "Weekly Rhythm Planning",
    plannedMinutes: 90,
    durationSeconds: 5100,
    pauseCount: 0,
    interruptionCount: 0,
    startedAt: "2026-10-06T10:00:00Z",
    completed: true,
  },
  {
    id: "fs-4",
    workspaceId: "ws-personal",
    date: "2026-10-05",
    taskId: "task-7",
    label: "Typography Specimen",
    plannedMinutes: 60,
    durationSeconds: 3600,
    pauseCount: 1,
    interruptionCount: 0,
    startedAt: "2026-10-05T14:00:00Z",
    completed: true,
  },
];

export const DEMO_HOURLY_STABILITY: HourlyStabilityPoint[] = [
  { hour: "8 am", score: 54, highlight: false },
  { hour: "9 am", score: 42, highlight: true },
  { hour: "10 am", score: 66, highlight: false },
  { hour: "11 am", score: 48, highlight: true, isPeak: true },
  { hour: "12 pm", score: 86, highlight: false },
  { hour: "1 pm", score: 60, highlight: true },
  { hour: "2 pm", score: 82, highlight: false },
  { hour: "3 pm", score: 40, highlight: true },
  { hour: "4 pm", score: 78, highlight: false },
  { hour: "5 pm", score: 34, highlight: true },
];

export const DEMO_HABITS: Habit[] = [
  {
    id: "hab-1",
    workspaceId: "ws-personal",
    title: "First 60m phone-free deep block",
    cadence: "Daily · Morning",
    targetDaysPerWeek: 6,
    streak: 7,
    bestStreak: 14,
    icon: "sun",
  },
  {
    id: "hab-2",
    workspaceId: "ws-personal",
    title: "Evening shutdown & tomorrow's 3 priorities",
    cadence: "Weekdays · 6:30 PM",
    targetDaysPerWeek: 5,
    streak: 5,
    bestStreak: 11,
    icon: "moon",
  },
  {
    id: "hab-3",
    workspaceId: "ws-personal",
    title: "20 pages technical or design reading",
    cadence: "Daily",
    targetDaysPerWeek: 5,
    streak: 4,
    bestStreak: 9,
    icon: "book",
  },
  {
    id: "hab-4",
    workspaceId: "ws-personal",
    title: "Afternoon sunlight walk",
    cadence: "Daily · 2:00 PM",
    targetDaysPerWeek: 7,
    streak: 9,
    bestStreak: 18,
    icon: "activity",
  },
];

function buildInitialHabitLogs(): HabitLog[] {
  const logs: HabitLog[] = [];
  const habitIds = ["hab-1", "hab-2", "hab-3", "hab-4"];
  for (let day = 1; day <= 31; day++) {
    const dateStr = `2026-10-${String(day).padStart(2, "0")}`;
    habitIds.forEach((hId, idx) => {
      if (day <= 7) {
        const done =
          (day + idx) % 4 !== 0 || (day === 7 && (idx === 0 || idx === 3));
        if (done) {
          logs.push({
            id: `hl-${hId}-${dateStr}`,
            habitId: hId,
            date: dateStr,
            completed: true,
          });
        }
      }
    });
  }
  return logs;
}

export const DEMO_HABIT_LOGS: HabitLog[] = buildInitialHabitLogs();

export const DEMO_GOALS: Goal[] = [
  {
    id: "goal-1",
    workspaceId: "ws-personal",
    title: "Ship Solstice v2 Design Language",
    category: "Craft & Product",
    targetDate: "2026-10-30",
    progress: 75,
    milestones: [
      { id: "ms-1", goalId: "goal-1", title: "Define surface & amber glow tokens", completed: true },
      { id: "ms-2", goalId: "goal-1", title: "Build timeline & capsule primitives", completed: true },
      { id: "ms-3", goalId: "goal-1", title: "Publish accessibility contrast audit", completed: true },
      { id: "ms-4", goalId: "goal-1", title: "Complete stakeholder handoff", completed: false },
    ],
  },
  {
    id: "goal-2",
    workspaceId: "ws-personal",
    title: "Maintain 18h/week sustained deep work",
    category: "Focus Discipline",
    targetDate: "2026-11-15",
    progress: 67,
    milestones: [
      { id: "ms-5", goalId: "goal-2", title: "Week 1: 16h logged", completed: true },
      { id: "ms-6", goalId: "goal-2", title: "Week 2: 18h logged", completed: true },
      { id: "ms-7", goalId: "goal-2", title: "Week 3: 18h logged", completed: false },
    ],
  },
  {
    id: "goal-3",
    workspaceId: "ws-personal",
    title: "Complete Q4 Architecture Documentation",
    category: "Engineering",
    targetDate: "2026-11-05",
    progress: 50,
    milestones: [
      { id: "ms-8", goalId: "goal-3", title: "Database schema & RLS policies", completed: true },
      { id: "ms-9", goalId: "goal-3", title: "Latency & caching playbook", completed: false },
    ],
  },
];

export const DEMO_NOTES: Note[] = [
  {
    id: "note-1",
    workspaceId: "ws-personal",
    title: "Principles for calm interfaces",
    content:
      "Contrast does not require glare. Use warm gold sparingly—like candlelight on dark obsidian—so attention naturally rests on what matters now.\n\nKey reminders for this week:\n• Protect the 9 AM–12 PM window before checking messages.\n• Keep daily goals capped at five tangible outcomes.\n• Review attention quality at 5 PM, not every hour.",
    tag: "Design Philosophy",
    pinned: true,
    updatedAt: "2026-10-07T08:45:00Z",
  },
  {
    id: "note-2",
    workspaceId: "ws-personal",
    title: "Client Walkthrough Agenda",
    content:
      "1. Walk through the redesigned Daily Timeline pill interactions.\n2. Demonstrate Focus Room session metrics & deterministic scoring.\n3. Confirm Q4 milestone dates and optional team workspace rollout.",
    tag: "Meetings",
    pinned: false,
    updatedAt: "2026-10-06T17:20:00Z",
  },
  {
    id: "note-3",
    workspaceId: "ws-personal",
    title: "October Studio Reading List",
    content:
      "• The Timeless Way of Building — Christopher Alexander\n• Grid Systems in Graphic Design — Josef Müller-Brockmann\n• Notes on calm software craft and tactile feedback",
    tag: "Reading",
    pinned: false,
    updatedAt: "2026-10-04T20:10:00Z",
  },
];

export const DEMO_LAYOUT: DashboardLayout = {
  visibleWidgets: [
    "deep_work",
    "attention_quality",
    "focus_stability",
    "daily_priorities",
    "upcoming_tasks",
    "habit_overview",
    "focus_insights",
  ],
  widgetOrder: [
    "deep_work",
    "attention_quality",
    "focus_stability",
    "daily_priorities",
    "upcoming_tasks",
    "habit_overview",
    "focus_insights",
  ],
};

export const DEMO_TEAM_ACTIVITY: TeamActivityItem[] = [
  {
    id: "act-1",
    workspaceId: "ws-northstar",
    actorName: "Marcus Chen",
    actorInitials: "MC",
    action: "completed focus block on",
    target: "Atlas Mobile Polish Sprint",
    timeAgo: "18m ago",
  },
  {
    id: "act-2",
    workspaceId: "ws-northstar",
    actorName: "Elena Rostova",
    actorInitials: "ER",
    action: "updated milestone for",
    target: "Publish release checklist",
    timeAgo: "1h ago",
  },
  {
    id: "act-3",
    workspaceId: "ws-northstar",
    actorName: "Julian Park",
    actorInitials: "JP",
    action: "scheduled review in",
    target: "Team Alignment Call",
    timeAgo: "3h ago",
  },
];

export const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Deep work streak reached 7 days",
    detail: "You logged at least 1h of uninterrupted focus all week.",
    time: "12m ago",
    read: false,
  },
  {
    id: "notif-2",
    title: "Call With Client at 4:00 PM",
    detail: "High priority block scheduled on your Daily Timeline.",
    time: "1h ago",
    read: false,
  },
  {
    id: "notif-3",
    title: "Marcus Chen shared Atlas Mobile updates",
    detail: "Northstar Design workspace activity updated.",
    time: "3h ago",
    read: true,
  },
];

export const WEEKLY_FOCUS_CHART = [
  { day: "Mon", minutes: 95, sessions: 2, quality: 84 },
  { day: "Tue", minutes: 130, sessions: 3, quality: 89 },
  { day: "Wed", minutes: 85, sessions: 2, quality: 88 },
  { day: "Thu", minutes: 150, sessions: 3, quality: 92 },
  { day: "Fri", minutes: 110, sessions: 2, quality: 86 },
  { day: "Sat", minutes: 65, sessions: 1, quality: 90 },
  { day: "Sun", minutes: 80, sessions: 2, quality: 91 },
];

export type PriorityLevel = "low" | "important" | "high";

export type TaskStatus = "todo" | "in_progress" | "done";

export type TimelineCategory = "task" | "event" | "focus" | "break";

export type WidgetId =
  | "deep_work"
  | "attention_quality"
  | "focus_stability"
  | "daily_priorities"
  | "upcoming_tasks"
  | "habit_overview"
  | "focus_insights";

export interface Profile {
  id: string;
  email: string;
  fullName: string;
  initials: string;
  roleTitle: string;
  timezone: string;
  attentionImageUrl?: string | null;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  type: "personal" | "team";
  ownerId: string;
}

export interface WorkspaceMember {
  id: string;
  workspaceId: string;
  name: string;
  initials: string;
  role: "Owner" | "Editor" | "Member";
  accent: string;
  online: boolean;
}

export interface Project {
  id: string;
  workspaceId: string;
  title: string;
  description: string;
  status: "active" | "planned" | "completed";
  color: string;
  startDate: string;
  dueDate: string;
  progress: number;
  leadInitials: string;
}

export interface Task {
  id: string;
  workspaceId: string;
  projectId: string | null;
  title: string;
  description: string;
  status: TaskStatus;
  priority: PriorityLevel;
  dueDate: string;
  estimatedMinutes: number;
  assigneeInitials?: string;
  isDailyGoal?: boolean;
  completedAt?: string | null;
}

export interface TimelineEvent {
  id: string;
  workspaceId: string;
  date: string; // YYYY-MM-DD
  title: string;
  category: TimelineCategory;
  priority: PriorityLevel;
  startHour: number; // e.g., 8.0 = 8:00 AM, 11.75 = 11:45 AM
  endHour: number;
  icon: "pen" | "doc" | "user" | "flame" | "coffee" | "calendar";
  notes?: string;
  completed?: boolean;
}

export interface FocusSession {
  id: string;
  workspaceId: string;
  date: string;
  taskId: string | null;
  label: string;
  plannedMinutes: number;
  durationSeconds: number;
  pauseCount: number;
  interruptionCount: number;
  startedAt: string;
  completed: boolean;
}

export interface Habit {
  id: string;
  workspaceId: string;
  title: string;
  cadence: string;
  targetDaysPerWeek: number;
  streak: number;
  bestStreak: number;
  icon: "sun" | "book" | "droplet" | "moon" | "activity";
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string;
  completed: boolean;
}

export interface Milestone {
  id: string;
  goalId: string;
  title: string;
  completed: boolean;
}

export interface Goal {
  id: string;
  workspaceId: string;
  title: string;
  category: string;
  targetDate: string;
  progress: number;
  milestones: Milestone[];
}

export interface Note {
  id: string;
  workspaceId: string;
  title: string;
  content: string;
  tag: string;
  pinned: boolean;
  updatedAt: string;
}

export interface DashboardLayout {
  visibleWidgets: WidgetId[];
  widgetOrder: WidgetId[];
}

export interface TeamActivityItem {
  id: string;
  workspaceId: string;
  actorName: string;
  actorInitials: string;
  action: string;
  target: string;
  timeAgo: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}

export interface HourlyStabilityPoint {
  hour: string;
  score: number;
  isPeak?: boolean;
  highlight?: boolean;
}

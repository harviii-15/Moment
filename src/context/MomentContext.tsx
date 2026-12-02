"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEMO_FOCUS_SESSIONS,
  DEMO_GOALS,
  DEMO_HABITS,
  DEMO_HABIT_LOGS,
  DEMO_HOURLY_STABILITY,
  DEMO_LAYOUT,
  DEMO_MEMBERS,
  DEMO_NOTES,
  DEMO_NOTIFICATIONS,
  DEMO_PROFILE,
  DEMO_PROJECTS,
  DEMO_TASKS,
  DEMO_TEAM_ACTIVITY,
  DEMO_TIMELINE_EVENTS,
  DEMO_TODAY,
  DEMO_WORKSPACES,
} from "@/lib/mock-data";
import { createClient } from "@/lib/supabase/client";
import { saveDashboardLayoutAction } from "@/lib/actions";
import {
  computeAttentionQuality,
  computeFocusStabilityScore,
  shiftIsoDate,
} from "@/lib/utils";
import type {
  DashboardLayout,
  FocusSession,
  Goal,
  Habit,
  HabitLog,
  HourlyStabilityPoint,
  Note,
  NotificationItem,
  PriorityLevel,
  Profile,
  Project,
  Task,
  TaskStatus,
  TeamActivityItem,
  TimelineEvent,
  WidgetId,
  Workspace,
  WorkspaceMember,
} from "@/types/moment";

const STORAGE_KEY = "moment_workspace_state_v1";

interface PersistedState {
  profile: Profile;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  members: WorkspaceMember[];
  projects: Project[];
  tasks: Task[];
  events: TimelineEvent[];
  focusSessions: FocusSession[];
  habits: Habit[];
  habitLogs: HabitLog[];
  goals: Goal[];
  notes: Note[];
  layout: DashboardLayout;
  teamActivity: TeamActivityItem[];
  notifications: NotificationItem[];
}

function getInitialState(): PersistedState {
  return {
    profile: DEMO_PROFILE,
    workspaces: DEMO_WORKSPACES,
    activeWorkspaceId: DEMO_WORKSPACES[0].id,
    members: DEMO_MEMBERS,
    projects: DEMO_PROJECTS,
    tasks: DEMO_TASKS,
    events: DEMO_TIMELINE_EVENTS,
    focusSessions: DEMO_FOCUS_SESSIONS,
    habits: DEMO_HABITS,
    habitLogs: DEMO_HABIT_LOGS,
    goals: DEMO_GOALS,
    notes: DEMO_NOTES,
    layout: DEMO_LAYOUT,
    teamActivity: DEMO_TEAM_ACTIVITY,
    notifications: DEMO_NOTIFICATIONS,
  };
}

interface FocusTimerState {
  isRunning: boolean;
  elapsedSeconds: number;
  plannedMinutes: number;
  activeTaskId: string | null;
  pauseCount: number;
  interruptionCount: number;
}

interface MomentContextValue {
  hydrated: boolean;
  previewMode: boolean;
  activeDate: string;
  setActiveDate: (date: string) => void;
  shiftDate: (delta: number) => void;
  profile: Profile;
  updateProfile: (patch: Partial<Profile>) => void;
  workspaces: Workspace[];
  activeWorkspace: Workspace;
  setActiveWorkspaceId: (id: string) => void;
  createWorkspace: (name: string, type: "personal" | "team") => void;
  members: WorkspaceMember[];
  inviteMember: (name: string, role: WorkspaceMember["role"]) => void;
  projects: Project[];
  allProjects: Project[];
  addProject: (
    project: Omit<Project, "id" | "workspaceId" | "progress" | "leadInitials">
  ) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  tasks: Task[];
  allTasks: Task[];
  addTask: (
    task: Omit<Task, "id" | "workspaceId"> & { workspaceId?: string }
  ) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTaskDone: (id: string) => void;
  moveTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => void;
  events: TimelineEvent[];
  dayEvents: TimelineEvent[];
  addEvent: (
    ev: Omit<TimelineEvent, "id" | "workspaceId"> & { workspaceId?: string }
  ) => void;
  updateEvent: (id: string, patch: Partial<TimelineEvent>) => void;
  deleteEvent: (id: string) => void;
  focusSessions: FocusSession[];
  dayFocusSeconds: number;
  attentionQuality: number;
  hourlyStability: HourlyStabilityPoint[];
  stabilityScore: number;
  focusTimer: FocusTimerState;
  toggleFocusTimer: () => void;
  resetFocusTimer: () => void;
  completeFocusSession: () => void;
  setFocusPlannedMinutes: (mins: number) => void;
  setFocusTaskId: (taskId: string | null) => void;
  recordInterruption: () => void;
  habits: Habit[];
  habitLogs: HabitLog[];
  addHabit: (title: string, cadence: string, icon: Habit["icon"]) => void;
  toggleHabitLog: (habitId: string, date: string) => void;
  goals: Goal[];
  addGoal: (title: string, category: string, targetDate: string, milestones: string[]) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  notes: Note[];
  addNote: (title: string, content: string, tag: string) => Note;
  updateNote: (id: string, patch: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  layout: DashboardLayout;
  toggleWidgetVisibility: (id: WidgetId) => void;
  moveWidgetOrder: (id: WidgetId, direction: "up" | "down") => void;
  resetLayout: () => void;
  teamActivity: TeamActivityItem[];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  resetDemoData: () => void;
  exportAllData: () => void;
}

const MomentContext = createContext<MomentContextValue | null>(null);

export function MomentProvider({
  children,
  previewMode = false,
}: {
  children: React.ReactNode;
  previewMode?: boolean;
}) {
  const [state, setState] = useState<PersistedState>(getInitialState);
  const [hydrated, setHydrated] = useState(previewMode);
  const [activeDate, setActiveDate] = useState(DEMO_TODAY);
  const [searchQuery, setSearchQuery] = useState("");
  const [focusTimer, setFocusTimer] = useState<FocusTimerState>({
    isRunning: false,
    elapsedSeconds: 0,
    plannedMinutes: 25,
    activeTaskId: "task-3",
    pauseCount: 0,
    interruptionCount: 0,
  });

  // Load persisted state on mount (unless previewMode)
  useEffect(() => {
    if (previewMode) return;
    let cancelled = false;

    async function load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw && !cancelled) {
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          setState((prev) => ({
            ...prev,
            ...parsed,
            layout: parsed.layout ?? prev.layout,
          }));
        }

        const supabase = createClient();
        if (supabase) {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user && !cancelled) {
            const { data: prof } = await supabase
              .from("profiles")
              .select("*")
              .eq("id", user.id)
              .maybeSingle();

            if (prof) {
              setState((prev) => ({
                ...prev,
                profile: {
                  id: prof.id,
                  email: prof.email,
                  fullName: prof.full_name,
                  initials: prof.initials,
                  roleTitle: prof.role_title,
                  timezone: prof.timezone,
                  attentionImageUrl: prof.attention_image_url,
                },
              }));
            }
          }
        }
      } catch {
        // Fallback gracefully to mock data
      } finally {
        if (!cancelled) setHydrated(true);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [previewMode]);

  // Persist to localStorage
  useEffect(() => {
    if (previewMode || !hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state, hydrated, previewMode]);

  // Focus timer tick
  useEffect(() => {
    if (!focusTimer.isRunning) return;
    const id = window.setInterval(() => {
      setFocusTimer((prev) => ({
        ...prev,
        elapsedSeconds: prev.elapsedSeconds + 1,
      }));
    }, 1000);
    return () => window.clearInterval(id);
  }, [focusTimer.isRunning]);

  const shiftDate = useCallback((delta: number) => {
    setActiveDate((prev) => shiftIsoDate(prev, delta));
  }, []);

  const activeWorkspace = useMemo(
    () =>
      state.workspaces.find((w) => w.id === state.activeWorkspaceId) ??
      state.workspaces[0],
    [state.workspaces, state.activeWorkspaceId]
  );

  const projects = useMemo(
    () => state.projects.filter((p) => p.workspaceId === activeWorkspace.id),
    [state.projects, activeWorkspace.id]
  );

  const tasks = useMemo(
    () => state.tasks.filter((t) => t.workspaceId === activeWorkspace.id),
    [state.tasks, activeWorkspace.id]
  );

  const events = useMemo(
    () => state.events.filter((e) => e.workspaceId === activeWorkspace.id),
    [state.events, activeWorkspace.id]
  );

  const dayEvents = useMemo(
    () => events.filter((e) => e.date === activeDate),
    [events, activeDate]
  );

  const focusSessions = useMemo(
    () =>
      state.focusSessions.filter((s) => s.workspaceId === activeWorkspace.id),
    [state.focusSessions, activeWorkspace.id]
  );

  const dayFocusSessions = useMemo(
    () => focusSessions.filter((s) => s.date === activeDate),
    [focusSessions, activeDate]
  );

  const dayFocusSeconds = useMemo(() => {
    const saved = dayFocusSessions.reduce(
      (sum, s) => sum + s.durationSeconds,
      0
    );
    const live = activeDate === DEMO_TODAY ? focusTimer.elapsedSeconds : 0;
    return saved + live;
  }, [dayFocusSessions, activeDate, focusTimer.elapsedSeconds]);

  const attentionQuality = useMemo(
    () => computeAttentionQuality(dayFocusSessions),
    [dayFocusSessions]
  );

  const hourlyStability = useMemo(() => {
    const dateOffset = activeDate === DEMO_TODAY ? 0 : activeDate.charCodeAt(9) % 7;
    return DEMO_HOURLY_STABILITY.map((pt, idx) => ({
      ...pt,
      score: Math.max(
        26,
        Math.min(95, pt.score + ((idx + dateOffset) % 2 === 0 ? dateOffset : -dateOffset))
      ),
    }));
  }, [activeDate]);

  const stabilityScore = useMemo(
    () => computeFocusStabilityScore(hourlyStability),
    [hourlyStability]
  );

  const habits = useMemo(
    () => state.habits.filter((h) => h.workspaceId === activeWorkspace.id),
    [state.habits, activeWorkspace.id]
  );

  const goals = useMemo(
    () => state.goals.filter((g) => g.workspaceId === activeWorkspace.id),
    [state.goals, activeWorkspace.id]
  );

  const notes = useMemo(
    () => state.notes.filter((n) => n.workspaceId === activeWorkspace.id),
    [state.notes, activeWorkspace.id]
  );

  const members = useMemo(
    () => state.members.filter((m) => m.workspaceId === activeWorkspace.id),
    [state.members, activeWorkspace.id]
  );

  const teamActivity = useMemo(
    () => state.teamActivity,
    [state.teamActivity]
  );

  // Actions
  const updateProfile = useCallback((patch: Partial<Profile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const setActiveWorkspaceId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeWorkspaceId: id }));
  }, []);

  const createWorkspace = useCallback((name: string, type: "personal" | "team") => {
    const id = `ws-${Date.now()}`;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    setState((prev) => ({
      ...prev,
      workspaces: [
        ...prev.workspaces,
        { id, name, slug, type, ownerId: prev.profile.id },
      ],
      members: [
        ...prev.members,
        {
          id: `mem-${Date.now()}`,
          workspaceId: id,
          name: prev.profile.fullName,
          initials: prev.profile.initials,
          role: "Owner",
          accent: "#E8A93A",
          online: true,
        },
      ],
      activeWorkspaceId: id,
    }));
  }, []);

  const inviteMember = useCallback(
    (name: string, role: WorkspaceMember["role"]) => {
      const parts = name.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
          : name.slice(0, 2).toUpperCase();
      const accents = ["#E8A93A", "#4FD6A5", "#6F8CFF", "#E86FA8"];
      const accent = accents[Math.floor(Math.random() * accents.length)];
      setState((prev) => ({
        ...prev,
        members: [
          ...prev.members,
          {
            id: `mem-${Date.now()}`,
            workspaceId: prev.activeWorkspaceId,
            name: name.trim(),
            initials,
            role,
            accent,
            online: true,
          },
        ],
        teamActivity: [
          {
            id: `act-${Date.now()}`,
            workspaceId: prev.activeWorkspaceId,
            actorName: prev.profile.fullName,
            actorInitials: prev.profile.initials,
            action: "invited",
            target: `${name.trim()} (${role})`,
            timeAgo: "Just now",
          },
          ...prev.teamActivity,
        ],
      }));
    },
    []
  );

  const addProject = useCallback(
    (project: Omit<Project, "id" | "workspaceId" | "progress" | "leadInitials">) => {
      setState((prev) => ({
        ...prev,
        projects: [
          {
            ...project,
            id: `proj-${Date.now()}`,
            workspaceId: prev.activeWorkspaceId,
            progress: 10,
            leadInitials: prev.profile.initials,
          },
          ...prev.projects,
        ],
      }));
    },
    []
  );

  const updateProject = useCallback((id: string, patch: Partial<Project>) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const addTask = useCallback(
    (task: Omit<Task, "id" | "workspaceId"> & { workspaceId?: string }) => {
      const id = `task-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        tasks: [
          {
            ...task,
            id,
            workspaceId: task.workspaceId ?? prev.activeWorkspaceId,
          },
          ...prev.tasks,
        ],
      }));
    },
    []
  );

  const updateTask = useCallback((id: string, patch: Partial<Task>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const toggleTaskDone = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id !== id) return t;
        const nextStatus: TaskStatus = t.status === "done" ? "todo" : "done";
        return {
          ...t,
          status: nextStatus,
          completedAt: nextStatus === "done" ? new Date().toISOString() : null,
        };
      }),
    }));
  }, []);

  const moveTaskStatus = useCallback((id: string, status: TaskStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status,
              completedAt: status === "done" ? new Date().toISOString() : null,
            }
          : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
  }, []);

  const addEvent = useCallback(
    (ev: Omit<TimelineEvent, "id" | "workspaceId"> & { workspaceId?: string }) => {
      setState((prev) => ({
        ...prev,
        events: [
          ...prev.events,
          {
            ...ev,
            id: `ev-${Date.now()}`,
            workspaceId: ev.workspaceId ?? prev.activeWorkspaceId,
          },
        ],
      }));
    },
    []
  );

  const updateEvent = useCallback((id: string, patch: Partial<TimelineEvent>) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    }));
  }, []);

  const deleteEvent = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.id !== id),
    }));
  }, []);

  const toggleFocusTimer = useCallback(() => {
    setFocusTimer((prev) => ({
      ...prev,
      isRunning: !prev.isRunning,
      pauseCount: prev.isRunning ? prev.pauseCount + 1 : prev.pauseCount,
    }));
  }, []);

  const resetFocusTimer = useCallback(() => {
    setFocusTimer((prev) => ({
      ...prev,
      isRunning: false,
      elapsedSeconds: 0,
      pauseCount: 0,
      interruptionCount: 0,
    }));
  }, []);

  const completeFocusSession = useCallback(() => {
    setFocusTimer((prev) => {
      const duration = Math.max(60, prev.elapsedSeconds);
      const taskTitle =
        state.tasks.find((t) => t.id === prev.activeTaskId)?.title ??
        "Focused Work Block";
      const newSession: FocusSession = {
        id: `fs-${Date.now()}`,
        workspaceId: state.activeWorkspaceId,
        date: activeDate,
        taskId: prev.activeTaskId,
        label: taskTitle,
        plannedMinutes: prev.plannedMinutes,
        durationSeconds: duration,
        pauseCount: prev.pauseCount,
        interruptionCount: prev.interruptionCount,
        startedAt: new Date().toISOString(),
        completed: true,
      };
      setState((s) => ({
        ...s,
        focusSessions: [newSession, ...s.focusSessions],
      }));
      return {
        ...prev,
        isRunning: false,
        elapsedSeconds: 0,
        pauseCount: 0,
        interruptionCount: 0,
      };
    });
  }, [activeDate, state.activeWorkspaceId, state.tasks]);

  const setFocusPlannedMinutes = useCallback((mins: number) => {
    setFocusTimer((prev) => ({ ...prev, plannedMinutes: mins }));
  }, []);

  const setFocusTaskId = useCallback((taskId: string | null) => {
    setFocusTimer((prev) => ({ ...prev, activeTaskId: taskId }));
  }, []);

  const recordInterruption = useCallback(() => {
    setFocusTimer((prev) => ({
      ...prev,
      interruptionCount: prev.interruptionCount + 1,
    }));
  }, []);

  const addHabit = useCallback(
    (title: string, cadence: string, icon: Habit["icon"]) => {
      setState((prev) => ({
        ...prev,
        habits: [
          ...prev.habits,
          {
            id: `hab-${Date.now()}`,
            workspaceId: prev.activeWorkspaceId,
            title,
            cadence,
            targetDaysPerWeek: 5,
            streak: 0,
            bestStreak: 0,
            icon,
          },
        ],
      }));
    },
    []
  );

  const toggleHabitLog = useCallback((habitId: string, date: string) => {
    setState((prev) => {
      const existing = prev.habitLogs.find(
        (l) => l.habitId === habitId && l.date === date
      );
      let nextLogs: HabitLog[];
      let delta = 0;
      if (existing) {
        nextLogs = prev.habitLogs.filter((l) => l.id !== existing.id);
        delta = -1;
      } else {
        nextLogs = [
          ...prev.habitLogs,
          { id: `hl-${Date.now()}`, habitId, date, completed: true },
        ];
        delta = 1;
      }
      return {
        ...prev,
        habitLogs: nextLogs,
        habits: prev.habits.map((h) => {
          if (h.id !== habitId) return h;
          const nextStreak = Math.max(0, h.streak + delta);
          return {
            ...h,
            streak: nextStreak,
            bestStreak: Math.max(h.bestStreak, nextStreak),
          };
        }),
      };
    });
  }, []);

  const addGoal = useCallback(
    (title: string, category: string, targetDate: string, milestones: string[]) => {
      const goalId = `goal-${Date.now()}`;
      setState((prev) => ({
        ...prev,
        goals: [
          {
            id: goalId,
            workspaceId: prev.activeWorkspaceId,
            title,
            category,
            targetDate,
            progress: 0,
            milestones: milestones
              .filter((m) => m.trim().length > 0)
              .map((m, idx) => ({
                id: `ms-${Date.now()}-${idx}`,
                goalId,
                title: m.trim(),
                completed: false,
              })),
          },
          ...prev.goals,
        ],
      }));
    },
    []
  );

  const toggleMilestone = useCallback((goalId: string, milestoneId: string) => {
    setState((prev) => ({
      ...prev,
      goals: prev.goals.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const doneCount = milestones.filter((m) => m.completed).length;
        const progress =
          milestones.length > 0
            ? Math.round((doneCount / milestones.length) * 100)
            : g.progress;
        return { ...g, milestones, progress };
      }),
    }));
  }, []);

  const addNote = useCallback(
    (title: string, content: string, tag: string): Note => {
      const newNote: Note = {
        id: `note-${Date.now()}`,
        workspaceId: state.activeWorkspaceId,
        title: title || "Untitled Note",
        content,
        tag: tag || "General",
        pinned: false,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        notes: [newNote, ...prev.notes],
      }));
      return newNote;
    },
    [state.activeWorkspaceId]
  );

  const updateNote = useCallback((id: string, patch: Partial<Note>) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id
          ? { ...n, ...patch, updatedAt: new Date().toISOString() }
          : n
      ),
    }));
  }, []);

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }, []);

  const persistLayout = useCallback(
    (nextLayout: DashboardLayout, workspaceId: string) => {
      if (!previewMode) {
        void saveDashboardLayoutAction(workspaceId, nextLayout);
      }
    },
    [previewMode]
  );

  const toggleWidgetVisibility = useCallback(
    (id: WidgetId) => {
      setState((prev) => {
        const exists = prev.layout.visibleWidgets.includes(id);
        const visibleWidgets = exists
          ? prev.layout.visibleWidgets.filter((w) => w !== id)
          : [...prev.layout.visibleWidgets, id];
        const nextLayout = { ...prev.layout, visibleWidgets };
        persistLayout(nextLayout, prev.activeWorkspaceId);
        return { ...prev, layout: nextLayout };
      });
    },
    [persistLayout]
  );

  const moveWidgetOrder = useCallback(
    (id: WidgetId, direction: "up" | "down") => {
      setState((prev) => {
        const order = [...prev.layout.widgetOrder];
        const idx = order.indexOf(id);
        if (idx === -1) return prev;
        const targetIdx = direction === "up" ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= order.length) return prev;
        const [item] = order.splice(idx, 1);
        order.splice(targetIdx, 0, item);
        const nextLayout = { ...prev.layout, widgetOrder: order };
        persistLayout(nextLayout, prev.activeWorkspaceId);
        return { ...prev, layout: nextLayout };
      });
    },
    [persistLayout]
  );

  const resetLayout = useCallback(() => {
    setState((prev) => {
      persistLayout(DEMO_LAYOUT, prev.activeWorkspaceId);
      return { ...prev, layout: DEMO_LAYOUT };
    });
  }, [persistLayout]);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = getInitialState();
    setState(fresh);
    setActiveDate(DEMO_TODAY);
    if (!previewMode) {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [previewMode]);

  const exportAllData = useCallback(() => {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `moment-export-${activeDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [state, activeDate]);

  const value: MomentContextValue = {
    hydrated,
    previewMode,
    activeDate,
    setActiveDate,
    shiftDate,
    profile: state.profile,
    updateProfile,
    workspaces: state.workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    createWorkspace,
    members,
    inviteMember,
    projects,
    allProjects: state.projects,
    addProject,
    updateProject,
    tasks,
    allTasks: state.tasks,
    addTask,
    updateTask,
    toggleTaskDone,
    moveTaskStatus,
    deleteTask,
    events,
    dayEvents,
    addEvent,
    updateEvent,
    deleteEvent,
    focusSessions,
    dayFocusSeconds,
    attentionQuality,
    hourlyStability,
    stabilityScore,
    focusTimer,
    toggleFocusTimer,
    resetFocusTimer,
    completeFocusSession,
    setFocusPlannedMinutes,
    setFocusTaskId,
    recordInterruption,
    habits,
    habitLogs: state.habitLogs,
    addHabit,
    toggleHabitLog,
    goals,
    addGoal,
    toggleMilestone,
    notes,
    addNote,
    updateNote,
    deleteNote,
    layout: state.layout,
    toggleWidgetVisibility,
    moveWidgetOrder,
    resetLayout,
    teamActivity,
    notifications: state.notifications,
    markAllNotificationsRead,
    searchQuery,
    setSearchQuery,
    resetDemoData,
    exportAllData,
  };

  return (
    <MomentContext.Provider value={value}>{children}</MomentContext.Provider>
  );
}

export function useMoment() {
  const ctx = useContext(MomentContext);
  if (!ctx) {
    throw new Error("useMoment must be used within a MomentProvider");
  }
  return ctx;
}

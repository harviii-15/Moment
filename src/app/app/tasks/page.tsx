"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  Columns3,
  List,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassSelect,
  GlassTextarea,
  IconTile,
  PriorityPill,
  SteelButton,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import type { PriorityLevel, Task, TaskStatus } from "@/types/moment";

const COLUMNS: { id: TaskStatus; title: string }[] = [
  { id: "todo", title: "To Do" },
  { id: "in_progress", title: "In Progress" },
  { id: "done", title: "Completed" },
];

export default function TasksPage() {
  const {
    tasks,
    projects,
    activeDate,
    addTask,
    updateTask,
    toggleTaskDone,
    moveTaskStatus,
    deleteTask,
  } = useMoment();

  const [view, setView] = useState<"list" | "kanban">("list");
  const [priorityFilter, setPriorityFilter] = useState<"all" | PriorityLevel>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | TaskStatus>("all");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);

  // Create form
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [priority, setPriority] = useState<PriorityLevel>("important");
  const [projectId, setProjectId] = useState<string>("");
  const [estMins, setEstMins] = useState("45");

  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      return true;
    });
  }, [tasks, priorityFilter, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      description: desc.trim(),
      priority,
      status: "todo",
      projectId: projectId || null,
      dueDate: activeDate,
      estimatedMinutes: Number(estMins) || 45,
      isDailyGoal: true,
    });
    setTitle("");
    setDesc("");
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6 pt-2">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-text-secondary">Commitments &amp; execution</p>
          <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
            Tasks
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="glass-pill inline-flex rounded-full p-1">
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition",
                view === "list"
                  ? "bg-white/12 text-text"
                  : "text-text-secondary hover:text-text"
              )}
            >
              <List className="h-3.5 w-3.5" /> List
            </button>
            <button
              type="button"
              onClick={() => setView("kanban")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] transition",
                view === "kanban"
                  ? "bg-white/12 text-text"
                  : "text-text-secondary hover:text-text"
              )}
            >
              <Columns3 className="h-3.5 w-3.5" /> Kanban
            </button>
          </div>

          <SteelButton onClick={() => setCreateOpen(true)}>
            <Plus className="h-4 w-4" /> New Task
          </SteelButton>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-white/[0.07] py-3.5">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "high", "important", "low"] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPriorityFilter(p)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-[12px] capitalize transition",
                priorityFilter === p
                  ? "border-gold/40 bg-gold/15 text-gold-light"
                  : "border-white/[0.07] bg-white/[0.03] text-text-secondary hover:text-text"
              )}
            >
              {p === "all" ? "All priorities" : p}
            </button>
          ))}
        </div>

        {view === "list" && (
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: "all", label: "All" },
                { id: "todo", label: "To Do" },
                { id: "in_progress", label: "In Progress" },
                { id: "done", label: "Done" },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-[12px] transition",
                  statusFilter === s.id
                    ? "bg-white/12 text-text"
                    : "text-text-secondary hover:text-text"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* List View */}
      {view === "list" ? (
        <div className="space-y-2.5">
          {filtered.map((task) => {
            const done = task.status === "done";
            const project = projects.find((p) => p.id === task.projectId);
            return (
              <motion.div
                key={task.id}
                layout
                className="glass-pill flex flex-wrap items-center justify-between gap-3 rounded-[20px] px-4 py-3.5 transition hover:border-white/15"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => toggleTaskDone(task.id)}
                    aria-label={`Toggle ${task.title}`}
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                      done
                        ? "border-gold bg-gold text-bg shadow-[0_0_12px_rgba(232,169,58,0.5)]"
                        : "border-white/25 hover:border-gold"
                    )}
                  >
                    {done && <Check className="h-3 w-3 stroke-[2.5]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedTask(task)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p
                      className={cn(
                        "truncate text-[14.5px]",
                        done ? "text-text-secondary line-through" : "text-text"
                      )}
                    >
                      {task.title}
                    </p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-text-secondary">
                      {project && <span>{project.title}</span>}
                      <span className="tabular-nums">· Due {task.dueDate}</span>
                      <span className="tabular-nums">· {task.estimatedMinutes}m</span>
                    </div>
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  <PriorityPill priority={task.priority} compact />
                  <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-0.5 text-[11px] capitalize text-text-secondary">
                    {task.status.replace("_", " ")}
                  </span>
                </div>
              </motion.div>
            );
          })}
          {filtered.length === 0 && (
            <GlassCard variant="flat" className="p-10 text-center text-[14px] text-text-secondary">
              No tasks match the current filter.
            </GlassCard>
          )}
        </div>
      ) : (
        /* Kanban View with draggable glass capsule cards */
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragTaskId) {
                    moveTaskStatus(dragTaskId, col.id);
                    setDragTaskId(null);
                  }
                }}
                className="glass-panel min-h-[380px] rounded-[26px] p-4"
              >
                <div className="mb-4 flex items-center justify-between px-1">
                  <h2 className="font-display text-[17px] text-text">{col.title}</h2>
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-text-secondary tabular-nums">
                    {colTasks.length}
                  </span>
                </div>

                <div className="space-y-3">
                  {colTasks.map((task) => {
                    const project = projects.find((p) => p.id === task.projectId);
                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={() => setDragTaskId(task.id)}
                        onClick={() => setSelectedTask(task)}
                        className="glass-card cursor-grab rounded-[22px] p-4 transition hover:border-white/15 active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={cn(
                              "text-[14px] font-normal",
                              task.status === "done"
                                ? "text-text-secondary line-through"
                                : "text-text"
                            )}
                          >
                            {task.title}
                          </p>
                        </div>
                        {task.description && (
                          <p className="mt-1.5 line-clamp-2 text-[12px] text-text-secondary">
                            {task.description}
                          </p>
                        )}
                        <div className="mt-3.5 flex items-center justify-between gap-2">
                          <PriorityPill priority={task.priority} compact />
                          <span className="text-[11px] text-text-tertiary tabular-nums">
                            {project ? project.title : task.dueDate}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-over Detail Panel */}
      <AnimatePresence>
        {selectedTask && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedTask(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 34 }}
              className="glass-card relative z-10 flex h-full w-full max-w-md flex-col justify-between rounded-l-[28px] p-6 sm:p-7"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <PriorityPill priority={selectedTask.priority} />
                  <IconTile
                    size="sm"
                    onClick={() => setSelectedTask(null)}
                    ariaLabel="Close task drawer"
                  >
                    <X className="h-4 w-4" />
                  </IconTile>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-text-tertiary">
                    Task Title
                  </label>
                  <GlassInput
                    value={selectedTask.title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedTask({ ...selectedTask, title: val });
                      updateTask(selectedTask.id, { title: val });
                    }}
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-text-tertiary">
                    Notes &amp; Context
                  </label>
                  <GlassTextarea
                    rows={4}
                    value={selectedTask.description}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedTask({ ...selectedTask, description: val });
                      updateTask(selectedTask.id, { description: val });
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-text-tertiary">
                      Status
                    </label>
                    <GlassSelect
                      value={selectedTask.status}
                      onChange={(e) => {
                        const status = e.target.value as TaskStatus;
                        setSelectedTask({ ...selectedTask, status });
                        moveTaskStatus(selectedTask.id, status);
                      }}
                    >
                      <option value="todo">To Do</option>
                      <option value="in_progress">In Progress</option>
                      <option value="done">Completed</option>
                    </GlassSelect>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-text-tertiary">
                      Priority
                    </label>
                    <GlassSelect
                      value={selectedTask.priority}
                      onChange={(e) => {
                        const p = e.target.value as PriorityLevel;
                        setSelectedTask({ ...selectedTask, priority: p });
                        updateTask(selectedTask.id, { priority: p });
                      }}
                    >
                      <option value="low">Low Priority</option>
                      <option value="important">Important</option>
                      <option value="high">High Priority</option>
                    </GlassSelect>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/[0.07] pt-4">
                <GlassButton
                  type="button"
                  onClick={() => {
                    deleteTask(selectedTask.id);
                    setSelectedTask(null);
                  }}
                  className="text-priority-high"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </GlassButton>
                <SteelButton type="button" onClick={() => setSelectedTask(null)}>
                  Done
                </SteelButton>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* New Task Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Task"
        subtitle="Add a clear deliverable to your active workspace."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Title
            </label>
            <GlassInput
              required
              placeholder="e.g., Audit weekly calendar buffers"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Description
            </label>
            <GlassTextarea
              rows={2}
              placeholder="Optional context..."
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Priority
              </label>
              <GlassSelect
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              >
                <option value="low">Low</option>
                <option value="important">Important</option>
                <option value="high">High</option>
              </GlassSelect>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Project
              </label>
              <GlassSelect
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
              >
                <option value="">None</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </GlassSelect>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Est. Mins
              </label>
              <GlassInput
                type="number"
                min={5}
                max={480}
                value={estMins}
                onChange={(e) => setEstMins(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" onClick={() => setCreateOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">Add Task</SteelButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

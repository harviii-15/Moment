"use client";

import React from "react";
import { Check, Flame } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import { DailyTimeline } from "@/components/dashboard/DailyTimeline";
import { GlassCard, PriorityPill } from "@/components/ui/primitives";
import type { TaskStatus } from "@/types/moment";

export type FeatureKey = "timeline" | "kanban" | "habits" | "goals";

export function FeaturePreview({ active }: { active: FeatureKey }) {
  const { tasks, moveTaskStatus, habits, habitLogs, toggleHabitLog, goals, toggleMilestone } =
    useMoment();

  return (
    <div className="glass-card relative min-h-[420px] overflow-hidden rounded-[30px] p-5 sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-amber-orb opacity-20 blur-2xl"
      />
      <AnimatePresence mode="wait">
        {active === "timeline" && (
          <motion.div
            key="timeline"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
          >
            <p className="mb-3 text-[12px] text-text-secondary">
              Interactive preview — drag pills to reschedule or click to inspect
            </p>
            <DailyTimeline compact />
          </motion.div>
        )}

        {active === "kanban" && (
          <motion.div
            key="kanban"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="space-y-4"
          >
            <p className="text-[12px] text-text-secondary">
              Interactive Kanban — click a status chip to advance any card
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(
                [
                  { id: "todo", label: "To Do" },
                  { id: "in_progress", label: "In Progress" },
                  { id: "done", label: "Completed" },
                ] as { id: TaskStatus; label: string }[]
              ).map((col) => {
                const colTasks = tasks.filter((t) => t.status === col.id).slice(0, 3);
                return (
                  <div
                    key={col.id}
                    className="rounded-[22px] border border-white/[0.06] bg-surface-1/85 p-3.5"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-[12.5px] font-medium text-text">
                        {col.label}
                      </span>
                      <span className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-text-secondary tabular-nums">
                        {colTasks.length}
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {colTasks.map((t) => (
                        <div
                          key={t.id}
                          className="glass-pill rounded-[18px] p-3"
                        >
                          <p className="text-[13px] font-normal text-text">
                            {t.title}
                          </p>
                          <div className="mt-2.5 flex items-center justify-between gap-2">
                            <PriorityPill priority={t.priority} compact />
                            <button
                              type="button"
                              onClick={() =>
                                moveTaskStatus(
                                  t.id,
                                  t.status === "todo"
                                    ? "in_progress"
                                    : t.status === "in_progress"
                                    ? "done"
                                    : "todo"
                                )
                              }
                              className="text-[11px] text-gold-light hover:underline"
                            >
                              {t.status === "done" ? "Reopen" : "Advance →"}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {active === "habits" && (
          <motion.div
            key="habits"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="space-y-4"
          >
            <p className="text-[12px] text-text-secondary">
              Interactive Habit Grid — click any day dot to toggle completion
            </p>
            <div className="space-y-3">
              {habits.slice(0, 3).map((habit) => {
                const days = Array.from(
                  { length: 14 },
                  (_, i) => `2026-10-${String(i + 1).padStart(2, "0")}`
                );
                return (
                  <GlassCard key={habit.id} variant="flat" className="p-4">
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <p className="text-[14px] text-text">{habit.title}</p>
                        <p className="text-[11px] text-text-secondary">{habit.cadence}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full border border-gold/25 bg-gold/10 px-2.5 py-0.5 text-[11px] text-gold-light tabular-nums">
                        <Flame className="h-3 w-3" /> {habit.streak}d streak
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-2">
                      {days.map((d, idx) => {
                        const done = habitLogs.some(
                          (l) => l.habitId === habit.id && l.date === d
                        );
                        return (
                          <button
                            key={d}
                            type="button"
                            onClick={() => toggleHabitLog(habit.id, d)}
                            className={cn(
                              "flex h-8 w-full items-center justify-center rounded-[10px] border text-[11px] transition tabular-nums",
                              done
                                ? "border-gold/45 bg-gold/20 text-gold-light shadow-[0_0_10px_rgba(232,169,58,0.28)]"
                                : "border-white/[0.06] bg-white/[0.02] text-text-tertiary hover:border-white/20"
                            )}
                          >
                            {idx + 1}
                          </button>
                        );
                      })}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </motion.div>
        )}

        {active === "goals" && (
          <motion.div
            key="goals"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28 }}
            className="space-y-4"
          >
            <p className="text-[12px] text-text-secondary">
              Interactive Goals — toggle milestones to recompute progress arcs
            </p>
            <div className="grid gap-3.5 sm:grid-cols-2">
              {goals.slice(0, 2).map((goal) => {
                const r = 28;
                const circ = 2 * Math.PI * r;
                const offset = circ - (goal.progress / 100) * circ;
                return (
                  <GlassCard key={goal.id} variant="flat" className="p-5">
                    <div className="flex items-center gap-4">
                      <svg width="70" height="70" className="-rotate-90 shrink-0">
                        <circle
                          cx="35"
                          cy="35"
                          r={r}
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="5"
                          fill="none"
                        />
                        <circle
                          cx="35"
                          cy="35"
                          r={r}
                          stroke="#E8A93A"
                          strokeWidth="5"
                          strokeLinecap="round"
                          strokeDasharray={circ}
                          strokeDashoffset={offset}
                          fill="none"
                        />
                      </svg>
                      <div>
                        <span className="text-[11px] uppercase tracking-wider text-gold-light/85">
                          {goal.category}
                        </span>
                        <h4 className="mt-0.5 text-[15px] text-text">{goal.title}</h4>
                        <p className="mt-1 text-[12px] text-text-secondary tabular-nums">
                          {goal.progress}% achieved
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-3.5">
                      {goal.milestones.map((ms) => (
                        <button
                          key={ms.id}
                          type="button"
                          onClick={() => toggleMilestone(goal.id, ms.id)}
                          className="flex w-full items-center gap-2.5 text-left text-[12.5px]"
                        >
                          <span
                            className={cn(
                              "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition",
                              ms.completed
                                ? "border-gold bg-gold text-bg"
                                : "border-white/25"
                            )}
                          >
                            {ms.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                          </span>
                          <span
                            className={cn(
                              ms.completed ? "text-text-secondary line-through" : "text-text/90"
                            )}
                          >
                            {ms.title}
                          </span>
                        </button>
                      ))}
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

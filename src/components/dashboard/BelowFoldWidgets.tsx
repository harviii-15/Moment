"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Flame, Sparkles } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip } from "recharts";
import { motion } from "motion/react";
import { useMoment } from "@/context/MomentContext";
import { WEEKLY_FOCUS_CHART } from "@/lib/mock-data";
import { cn, formatDurationCompact } from "@/lib/utils";
import { GlassCard, PriorityPill } from "@/components/ui/primitives";

export function DailyPrioritiesWidget() {
  const { tasks, toggleTaskDone } = useMoment();
  const dailyGoals = tasks.filter((t) => t.isDailyGoal).slice(0, 4);

  return (
    <GlassCard
      variant="amber"
      hover
      className="relative flex flex-col justify-between overflow-hidden p-6 sm:p-7"
    >
      {/* Warm subtle gold gradient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 80% at 10% 0%, rgba(232,169,58,0.22) 0%, rgba(30,24,16,0.92) 60%, #151618 100%)",
        }}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between">
          <span className="text-[12px] uppercase tracking-[0.14em] text-gold-light/80">
            Daily Highlight
          </span>
          <Sparkles className="h-4 w-4 text-gold-light/80" />
        </div>
        <h3 className="mt-3 font-display text-[24px] font-light leading-snug tracking-[-0.02em] text-text">
          Protect your{" "}
          <span className="font-serif italic text-gold-light">quietest</span>{" "}
          morning hour.
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-white/65">
          Complete the top three commitments below before switching to reactive work.
        </p>
      </div>

      <div className="relative z-10 mt-5 space-y-2.5">
        {dailyGoals.map((task) => {
          const done = task.status === "done";
          return (
            <button
              key={task.id}
              type="button"
              onClick={() => toggleTaskDone(task.id)}
              className="flex w-full items-center justify-between gap-3 rounded-[16px] border border-white/[0.08] bg-black/30 px-3.5 py-2.5 text-left transition hover:border-gold/30"
            >
              <div className="flex min-w-0 items-center gap-3">
                <motion.span
                  animate={done ? { scale: [1, 1.18, 1] } : undefined}
                  transition={{ duration: 0.25 }}
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                    done
                      ? "border-gold bg-gold text-bg shadow-[0_0_12px_rgba(232,169,58,0.65)]"
                      : "border-white/25 bg-transparent"
                  )}
                >
                  {done && <Check className="h-3 w-3 stroke-[2.5]" />}
                </motion.span>
                <span
                  className={cn(
                    "truncate text-[13px] transition-colors",
                    done ? "text-white/45 line-through" : "text-text"
                  )}
                >
                  {task.title}
                </span>
              </div>
              <span className="text-[11px] text-white/55 tabular-nums">
                {task.estimatedMinutes}m
              </span>
            </button>
          );
        })}
      </div>
    </GlassCard>
  );
}

export function UpcomingTasksWidget() {
  const { tasks, projects, toggleTaskDone } = useMoment();
  const upcoming = tasks.filter((t) => t.status !== "done").slice(0, 5);

  return (
    <GlassCard className="flex flex-col justify-between p-6 sm:p-7">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-[19px] font-normal text-text">
            Upcoming Tasks &amp; Deadlines
          </h3>
          <p className="mt-0.5 text-[12px] text-text-secondary">
            Active items across your projects
          </p>
        </div>
        <Link
          href="/app/tasks"
          className="inline-flex items-center gap-1 text-[12px] text-text-secondary transition hover:text-text"
        >
          View all <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="space-y-2.5">
        {upcoming.map((task) => {
          const project = projects.find((p) => p.id === task.projectId);
          return (
            <div
              key={task.id}
              className="glass-pill flex items-center justify-between gap-3 rounded-[18px] px-4 py-3 transition hover:border-white/15"
            >
              <button
                type="button"
                onClick={() => toggleTaskDone(task.id)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-white/25 transition hover:border-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-transparent" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] text-text">{task.title}</p>
                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-text-secondary">
                    {project && (
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: project.color }}
                        />
                        {project.title}
                      </span>
                    )}
                    <span className="tabular-nums">· Due {task.dueDate}</span>
                  </div>
                </div>
              </button>
              <PriorityPill priority={task.priority} compact />
            </div>
          );
        })}
        {upcoming.length === 0 && (
          <p className="py-8 text-center text-[13px] text-text-secondary">
            Every upcoming task is complete.
          </p>
        )}
      </div>
    </GlassCard>
  );
}

export function HabitOverviewWidget() {
  const { habits, habitLogs, activeDate, toggleHabitLog } = useMoment();
  const weekDays = ["2026-10-01", "2026-10-02", "2026-10-03", "2026-10-04", "2026-10-05", "2026-10-06", "2026-10-07"];

  return (
    <GlassCard variant="flat" className="flex flex-col justify-between p-6 sm:p-7">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-[19px] font-normal text-text">
            Habit Rhythm
          </h3>
          <p className="mt-0.5 text-[12px] text-text-secondary">
            Tap today&apos;s anchor to log completion
          </p>
        </div>
        <Link
          href="/app/habits"
          className="inline-flex items-center gap-1 text-[12px] text-text-secondary transition hover:text-text"
        >
          Calendar <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="space-y-3">
        {habits.map((habit) => {
          const isTodayDone = habitLogs.some(
            (l) => l.habitId === habit.id && l.date === activeDate
          );
          return (
            <div
              key={habit.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-white/[0.06] bg-surface-2/60 px-4 py-3"
            >
              <button
                type="button"
                onClick={() => toggleHabitLog(habit.id, activeDate)}
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition",
                    isTodayDone
                      ? "border-gold bg-gold text-bg shadow-[0_0_10px_rgba(232,169,58,0.5)]"
                      : "border-white/20"
                  )}
                >
                  {isTodayDone && <Check className="h-3 w-3 stroke-[2.5]" />}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[13.5px] text-text">{habit.title}</p>
                  <p className="text-[11px] text-text-secondary">{habit.cadence}</p>
                </div>
              </button>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-1.5 sm:flex">
                  {weekDays.map((d) => {
                    const done = habitLogs.some(
                      (l) => l.habitId === habit.id && l.date === d
                    );
                    return (
                      <span
                        key={d}
                        title={d}
                        className={cn(
                          "h-2 w-2 rounded-full transition",
                          done
                            ? "bg-gold shadow-[0_0_6px_rgba(232,169,58,0.6)]"
                            : "bg-white/10"
                        )}
                      />
                    );
                  })}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-gold-light tabular-nums">
                  <Flame className="h-3 w-3" />
                  {habit.streak}d
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}

export function FocusInsightsWidget() {
  const { focusSessions } = useMoment();
  const completedCount = focusSessions.filter((s) => s.completed).length;

  return (
    <GlassCard className="flex flex-col justify-between p-6 sm:p-7">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-[19px] font-normal text-text">
            Focus Insights
          </h3>
          <p className="mt-0.5 text-[12px] text-text-secondary">
            7-day sustained session minutes
          </p>
        </div>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.045] px-3 py-1 text-[12px] text-text/85 tabular-nums">
          {completedCount} sessions
        </span>
      </div>

      <div className="mt-4 h-[116px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={WEEKLY_FOCUS_CHART} margin={{ top: 8, right: 6, left: 6, bottom: 0 }}>
            <defs>
              <linearGradient id="focusAreaGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#E8A93A" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#E8A93A" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as { day: string; minutes: number };
                return (
                  <div className="glass-pill rounded-[10px] px-2.5 py-1 text-[12px] text-text">
                    {d.day}: <span className="font-medium text-gold-light tabular-nums">{d.minutes}m</span>
                  </div>
                );
              }}
            />
            <Area
              type="monotone"
              dataKey="minutes"
              stroke="#FFC95C"
              strokeWidth={2}
              fill="url(#focusAreaGold)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-3 space-y-2 border-t border-white/[0.06] pt-3">
        {focusSessions.slice(0, 2).map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between text-[12px]"
          >
            <span className="truncate text-text/85">{s.label}</span>
            <span className="text-text-secondary tabular-nums">
              {formatDurationCompact(s.durationSeconds)}
            </span>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}

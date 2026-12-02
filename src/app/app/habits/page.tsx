"use client";

import React, { useState } from "react";
import { Award, Flame, Plus } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassSelect,
  SteelButton,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import type { Habit } from "@/types/moment";

const DAYS_IN_OCTOBER = Array.from({ length: 31 }, (_, i) => i + 1);

export default function HabitsPage() {
  const { habits, habitLogs, addHabit, toggleHabitLog } = useMoment();
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [cadence, setCadence] = useState("Daily · Morning");
  const [icon, setIcon] = useState<Habit["icon"]>("sun");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addHabit(title.trim(), cadence, icon);
    setTitle("");
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-text-secondary">October 2026 · Consistency Grid</p>
          <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
            Habits
          </h1>
        </div>
        <SteelButton onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> New Habit
        </SteelButton>
      </div>

      <div className="space-y-4">
        {habits.map((habit) => {
          const monthCount = habitLogs.filter(
            (l) => l.habitId === habit.id && l.date.startsWith("2026-10-")
          ).length;

          return (
            <GlassCard key={habit.id} className="p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-[20px] font-normal text-text">
                    {habit.title}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-text-secondary">
                    {habit.cadence} · {monthCount} completions in October
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] text-gold-light tabular-nums">
                    <Flame className="h-3.5 w-3.5" /> {habit.streak} day streak
                  </span>
                  <span className="glass-pill inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] text-text-secondary tabular-nums">
                    <Award className="h-3.5 w-3.5" /> Best {habit.bestStreak}d
                  </span>
                </div>
              </div>

              {/* Monthly Calendar Grid with gold completion dots */}
              <div className="grid grid-cols-7 gap-2 sm:grid-cols-11 lg:grid-cols-[repeat(16,minmax(0,1fr))]">
                {DAYS_IN_OCTOBER.map((day) => {
                  const dateStr = `2026-10-${String(day).padStart(2, "0")}`;
                  const done = habitLogs.some(
                    (l) => l.habitId === habit.id && l.date === dateStr
                  );
                  return (
                    <button
                      key={dateStr}
                      type="button"
                      onClick={() => toggleHabitLog(habit.id, dateStr)}
                      title={`${habit.title} — Oct ${day}`}
                      className={cn(
                        "group flex flex-col items-center justify-center gap-1 rounded-[12px] border py-2 text-[11px] transition tabular-nums",
                        done
                          ? "border-gold/45 bg-gold/15 text-text shadow-[inset_0_1px_0_rgba(255,210,122,0.2)]"
                          : "border-white/[0.06] bg-surface-1/70 text-text-tertiary hover:border-white/20 hover:text-text"
                      )}
                    >
                      <span>{day}</span>
                      <span
                        className={cn(
                          "h-2 w-2 rounded-full transition",
                          done
                            ? "bg-gold-light shadow-[0_0_8px_rgba(255,201,92,0.9)]"
                            : "bg-white/10 group-hover:bg-white/25"
                        )}
                      />
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          );
        })}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Daily Habit"
        subtitle="Create a recurring ritual to track on your monthly grid."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Habit Title
            </label>
            <GlassInput
              required
              placeholder="e.g., 15m quiet breathwork before desk time"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Cadence
              </label>
              <GlassInput
                value={cadence}
                onChange={(e) => setCadence(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Icon
              </label>
              <GlassSelect
                value={icon}
                onChange={(e) => setIcon(e.target.value as Habit["icon"])}
              >
                <option value="sun">Morning Sun</option>
                <option value="moon">Evening Wind-down</option>
                <option value="book">Reading</option>
                <option value="activity">Movement</option>
              </GlassSelect>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" onClick={() => setCreateOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">Add Habit</SteelButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

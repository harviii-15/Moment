"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn, formatDateTile, formatHourLabel, shiftIsoDate } from "@/lib/utils";
import { DailyTimeline } from "@/components/dashboard/DailyTimeline";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassSelect,
  IconTile,
  PriorityPill,
  SteelButton,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import type { PriorityLevel, TimelineCategory } from "@/types/moment";

type CalView = "day" | "week" | "month" | "agenda";

export default function CalendarPage() {
  const { activeDate, setActiveDate, shiftDate, events, addEvent } = useMoment();
  const [view, setView] = useState<CalView>("day");
  const [addOpen, setAddOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TimelineCategory>("focus");
  const [priority, setPriority] = useState<PriorityLevel>("important");
  const [startHour, setStartHour] = useState("9");
  const [endHour, setEndHour] = useState("11");

  const dateInfo = formatDateTile(activeDate);

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => shiftIsoDate(activeDate, i - 2));
  }, [activeDate]);

  const monthDays = useMemo(() => {
    return Array.from({ length: 31 }, (_, i) => `2026-10-${String(i + 1).padStart(2, "0")}`);
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const s = Number(startHour);
    const en = Math.max(s + 0.5, Number(endHour));
    addEvent({
      date: activeDate,
      title: title.trim(),
      category,
      priority,
      startHour: s,
      endHour: en,
      icon: category === "focus" ? "flame" : category === "break" ? "coffee" : "calendar",
    });
    setTitle("");
    setAddOpen(false);
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-text-secondary">
            {dateInfo.month} {dateInfo.day}, 2026
          </p>
          <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
            Calendar &amp; Planner
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="glass-pill inline-flex rounded-full p-1">
            {(["day", "week", "month", "agenda"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-[12.5px] capitalize transition",
                  view === v
                    ? "bg-white/12 text-text"
                    : "text-text-secondary hover:text-text"
                )}
              >
                {v}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <IconTile size="sm" onClick={() => shiftDate(-1)} ariaLabel="Previous day">
              <ArrowLeft className="h-3.5 w-3.5" />
            </IconTile>
            <IconTile size="sm" onClick={() => shiftDate(1)} ariaLabel="Next day">
              <ArrowRight className="h-3.5 w-3.5" />
            </IconTile>
          </div>

          <SteelButton onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4" /> Schedule
          </SteelButton>
        </div>
      </div>

      {view === "day" && <DailyTimeline />}

      {view === "week" && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-7">
          {weekDates.map((d) => {
            const tile = formatDateTile(d);
            const dayItems = events
              .filter((e) => e.date === d)
              .sort((a, b) => a.startHour - b.startHour);
            const isSelected = d === activeDate;
            return (
              <GlassCard
                key={d}
                variant={isSelected ? "glass" : "flat"}
                onClick={() => setActiveDate(d)}
                className={cn(
                  "min-h-[260px] p-4 transition",
                  isSelected && "border-gold/35"
                )}
              >
                <div className="mb-3 flex items-baseline justify-between border-b border-white/[0.06] pb-2">
                  <span className="font-display text-[18px] text-text tabular-nums">
                    {tile.day}
                  </span>
                  <span className="text-[11px] text-text-secondary">{tile.month}</span>
                </div>
                <div className="space-y-2">
                  {dayItems.map((ev) => (
                    <div
                      key={ev.id}
                      className={cn(
                        "rounded-[14px] border px-2.5 py-2 text-[12px]",
                        ev.category === "focus"
                          ? "border-gold/30 bg-gold/10 text-text"
                          : "border-white/[0.08] bg-white/[0.04] text-text/90"
                      )}
                    >
                      <p className="truncate font-medium">{ev.title}</p>
                      <p className="mt-0.5 text-[10.5px] text-text-secondary tabular-nums">
                        {formatHourLabel(ev.startHour)}
                      </p>
                    </div>
                  ))}
                  {dayItems.length === 0 && (
                    <p className="pt-6 text-center text-[11px] text-text-tertiary">
                      Open day
                    </p>
                  )}
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {view === "month" && (
        <GlassCard variant="flat" className="p-5 sm:p-6">
          <div className="mb-4 grid grid-cols-7 text-center text-[11px] uppercase tracking-wider text-text-tertiary">
            {["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"].map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 md:grid-cols-7">
            {monthDays.map((d) => {
              const tile = formatDateTile(d);
              const items = events.filter((e) => e.date === d);
              const selected = d === activeDate;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    setActiveDate(d);
                    setView("day");
                  }}
                  className={cn(
                    "min-h-[104px] rounded-[18px] border p-2.5 text-left transition",
                    selected
                      ? "border-gold/45 bg-gold/10"
                      : "border-white/[0.06] bg-surface-2/50 hover:border-white/15"
                  )}
                >
                  <span className="text-[12px] font-medium text-text tabular-nums">
                    {tile.day}
                  </span>
                  <div className="mt-1.5 space-y-1">
                    {items.slice(0, 2).map((ev) => (
                      <div
                        key={ev.id}
                        className="truncate rounded-full border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[10.5px] text-text/90"
                      >
                        {ev.title}
                      </div>
                    ))}
                    {items.length > 2 && (
                      <span className="block px-1 text-[10px] text-gold-light">
                        +{items.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </GlassCard>
      )}

      {view === "agenda" && (
        <div className="space-y-3">
          {events
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour)
            .map((ev) => (
              <div
                key={ev.id}
                className="glass-pill flex flex-wrap items-center justify-between gap-3 rounded-[20px] px-5 py-3.5"
              >
                <div className="flex items-center gap-4">
                  <span className="w-24 text-[12px] text-gold-light tabular-nums">
                    {ev.date}
                  </span>
                  <div>
                    <p className="text-[14px] text-text">{ev.title}</p>
                    <p className="text-[12px] text-text-secondary tabular-nums">
                      {formatHourLabel(ev.startHour)} – {formatHourLabel(ev.endHour)}
                    </p>
                  </div>
                </div>
                <PriorityPill priority={ev.priority} compact />
              </div>
            ))}
        </div>
      )}

      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Schedule Block"
        subtitle={`Adding to ${dateInfo.month} ${dateInfo.day}`}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">Title</label>
            <GlassInput
              required
              placeholder="e.g., Deep Focus Architecture"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Category
              </label>
              <GlassSelect
                value={category}
                onChange={(e) => setCategory(e.target.value as TimelineCategory)}
              >
                <option value="focus">Focus</option>
                <option value="task">Task</option>
                <option value="event">Event</option>
                <option value="break">Break</option>
              </GlassSelect>
            </div>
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
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">Start</label>
              <GlassSelect
                value={startHour}
                onChange={(e) => setStartHour(e.target.value)}
              >
                {Array.from({ length: 12 }, (_, i) => 8 + i).map((h) => (
                  <option key={h} value={String(h)}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </GlassSelect>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">End</label>
              <GlassSelect
                value={endHour}
                onChange={(e) => setEndHour(e.target.value)}
              >
                {Array.from({ length: 12 }, (_, i) => 9 + i).map((h) => (
                  <option key={h} value={String(h)}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </GlassSelect>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" onClick={() => setAddOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">Add Block</SteelButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Calendar,
  Check,
  Coffee,
  FileText,
  Flame,
  PenTool,
  Trash2,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useMoment } from "@/context/MomentContext";
import { cn, formatHourLabel } from "@/lib/utils";
import {
  GlassButton,
  GlassInput,
  GlassSelect,
  GlassTextarea,
  IconTile,
  PriorityPill,
  SteelButton,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import type {
  PriorityLevel,
  TimelineCategory,
  TimelineEvent,
} from "@/types/moment";

const START_HOUR = 8;
const END_HOUR = 20;
const TOTAL_HOURS = END_HOUR - START_HOUR; // 12 hours
const HOURS = Array.from({ length: TOTAL_HOURS + 1 }, (_, i) => START_HOUR + i);

function EventGlyph({ icon }: { icon: TimelineEvent["icon"] }) {
  const cls = "h-3.5 w-3.5 text-text/80";
  switch (icon) {
    case "pen":
      return <PenTool className={cls} />;
    case "doc":
      return <FileText className={cls} />;
    case "user":
      return <User className={cls} />;
    case "flame":
      return <Flame className="h-3.5 w-3.5 text-gold-light" />;
    case "coffee":
      return <Coffee className={cls} />;
    default:
      return <Calendar className={cls} />;
  }
}

/**
 * Greedily packs timeline items into non-overlapping horizontal rows.
 * Preserves the signature staggered step rhythm when items sit sequentially.
 */
function packRows(events: TimelineEvent[]): { event: TimelineEvent; row: number }[] {
  const sorted = [...events].sort((a, b) => a.startHour - b.startHour);
  const rowEnds: number[] = [];
  const result: { event: TimelineEvent; row: number }[] = [];

  sorted.forEach((ev, idx) => {
    // Give the classic 3-item layout an intentional staggered cadence when space allows
    let placedRow = -1;
    if (sorted.length === 3 && idx === 1 && ev.startHour >= sorted[0].endHour) {
      placedRow = 1;
      rowEnds[1] = ev.endHour;
    } else {
      for (let r = 0; r < rowEnds.length; r++) {
        if (rowEnds[r] <= ev.startHour + 0.05) {
          placedRow = r;
          rowEnds[r] = ev.endHour;
          break;
        }
      }
    }
    if (placedRow === -1) {
      placedRow = rowEnds.length;
      rowEnds.push(ev.endHour);
    }
    result.push({ event: ev, row: placedRow });
  });

  return result;
}

export function TimelinePill({
  event,
  onSelect,
  onDragHours,
  onResizeEndHour,
  trackWidthPx,
  rowHeight = 64,
  rowIndex = 0,
}: {
  event: TimelineEvent;
  onSelect: (ev: TimelineEvent) => void;
  onDragHours: (id: string, newStart: number, newEnd: number) => void;
  onResizeEndHour: (id: string, newEnd: number) => void;
  trackWidthPx: number;
  rowHeight?: number;
  rowIndex?: number;
}) {
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [resizeOffsetPx, setResizeOffsetPx] = useState(0);
  const pointerState = useRef<{
    mode: "move" | "resize" | null;
    startX: number;
    moved: boolean;
  }>({ mode: null, startX: 0, moved: false });

  const clampedStart = Math.max(START_HOUR, Math.min(END_HOUR - 0.5, event.startHour));
  const clampedEnd = Math.min(END_HOUR, Math.max(clampedStart + 0.5, event.endHour));

  const leftPct = ((clampedStart - START_HOUR) / TOTAL_HOURS) * 100;
  const widthPct = ((clampedEnd - clampedStart) / TOTAL_HOURS) * 100;

  const pxPerHour = trackWidthPx > 0 ? trackWidthPx / TOTAL_HOURS : 72;

  const snapQuarter = (val: number) => Math.round(val * 4) / 4;

  const startDrag = (e: React.PointerEvent, mode: "move" | "resize") => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointerState.current = { mode, startX: e.clientX, moved: false };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!pointerState.current.mode) return;
    const dx = e.clientX - pointerState.current.startX;
    if (Math.abs(dx) > 4) {
      pointerState.current.moved = true;
    }
    if (pointerState.current.mode === "move") {
      setDragOffsetPx(dx);
    } else {
      setResizeOffsetPx(dx);
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const mode = pointerState.current.mode;
    const moved = pointerState.current.moved;
    pointerState.current.mode = null;

    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }

    if (!moved) {
      setDragOffsetPx(0);
      setResizeOffsetPx(0);
      if (mode === "move") {
        onSelect(event);
      }
      return;
    }

    if (mode === "move") {
      const deltaHours = snapQuarter(dragOffsetPx / pxPerHour);
      const duration = clampedEnd - clampedStart;
      const nextStart = Math.max(
        START_HOUR,
        Math.min(END_HOUR - duration, clampedStart + deltaHours)
      );
      onDragHours(event.id, nextStart, nextStart + duration);
      setDragOffsetPx(0);
    } else if (mode === "resize") {
      const deltaHours = snapQuarter(resizeOffsetPx / pxPerHour);
      const nextEnd = Math.max(
        clampedStart + 0.5,
        Math.min(END_HOUR, clampedEnd + deltaHours)
      );
      onResizeEndHour(event.id, nextEnd);
      setResizeOffsetPx(0);
    }
  };

  const isFocus = event.category === "focus";
  const isBreak = event.category === "break";

  return (
    <motion.div
      layout
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      onPointerDown={(e) => startDrag(e, "move")}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        left: `calc(${leftPct}% + ${dragOffsetPx}px)`,
        width: `max(150px, calc(${widthPct}% + ${resizeOffsetPx}px))`,
        top: `${rowIndex * rowHeight}px`,
      }}
      title={`${event.title} (${formatHourLabel(event.startHour)} – ${formatHourLabel(event.endHour)})`}
      className={cn(
        "group absolute z-10 flex h-[50px] cursor-grab items-center justify-between gap-2.5 rounded-full px-2.5 pr-3 transition-shadow active:cursor-grabbing select-none",
        isFocus
          ? "border border-gold/30 bg-gradient-to-b from-[#2A2216]/95 to-[#1B1712]/95 shadow-[inset_0_1px_0_rgba(255,210,122,0.18),0_10px_24px_-10px_rgba(0,0,0,0.8)]"
          : isBreak
          ? "break-hatch border border-white/[0.06] bg-surface-2/60 opacity-80"
          : "glass-pill hover:border-white/15"
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <IconTile size="sm" className="shrink-0 rounded-full">
          <EventGlyph icon={event.icon} />
        </IconTile>
        <span
          className={cn(
            "truncate text-[13px] font-normal text-text/95",
            event.completed && "line-through text-text-secondary"
          )}
        >
          {event.title}
        </span>
      </div>

      <PriorityPill priority={event.priority} compact className="shrink-0" />

      {/* Right resize handle */}
      <div
        onPointerDown={(e) => startDrag(e, "resize")}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        aria-label="Resize event duration"
        className="absolute right-0 top-1 bottom-1 w-3 cursor-ew-resize rounded-r-full opacity-0 transition-opacity group-hover:opacity-100"
      >
        <div className="mx-auto mt-3 h-4 w-[2px] rounded-full bg-white/35" />
      </div>
    </motion.div>
  );
}

export function DailyTimeline({ compact = false }: { compact?: boolean }) {
  const { dayEvents, activeDate, addEvent, updateEvent, deleteEvent } =
    useMoment();
  const trackRef = useRef<HTMLDivElement>(null);
  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Add event form state
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<TimelineCategory>("task");
  const [priority, setPriority] = useState<PriorityLevel>("important");
  const [startHour, setStartHour] = useState("10");
  const [endHour, setEndHour] = useState("12");
  const [notes, setNotes] = useState("");

  const packed = useMemo(() => packRows(dayEvents), [dayEvents]);
  const maxRow = packed.reduce((max, item) => Math.max(max, item.row), 1);
  const trackHeight = Math.max(142, (maxRow + 1) * 64 + 10);

  // Live current-time indicator positioned harmoniously inside 8AM–8PM
  const nowIndicatorHour = 11.4; // 11:24 AM visual default matching golden midday focus
  const nowPct = ((nowIndicatorHour - START_HOUR) / TOTAL_HOURS) * 100;

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    const s = Math.max(START_HOUR, Math.min(END_HOUR - 0.5, Number(startHour)));
    const en = Math.max(s + 0.5, Math.min(END_HOUR, Number(endHour)));
    const iconMap: Record<TimelineCategory, TimelineEvent["icon"]> = {
      task: "pen",
      focus: "flame",
      event: "user",
      break: "coffee",
    };
    addEvent({
      date: activeDate,
      title: title.trim() || "Focused Work Block",
      category,
      priority,
      startHour: s,
      endHour: en,
      icon: iconMap[category],
      notes: notes.trim() || undefined,
    });
    setTitle("");
    setNotes("");
    setAddModalOpen(false);
  };

  return (
    <section
      aria-label="Daily Timeline"
      className={cn(
        "glass-panel relative rounded-[28px] p-5 sm:p-7",
        compact && "p-4 sm:p-5"
      )}
    >
      {/* Header row */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <h2 className="font-display text-[19px] font-normal tracking-[-0.01em] text-text">
            Daily Timeline
          </h2>
          <span className="h-4 w-px bg-white/10" aria-hidden="true" />
          <span className="text-[13px] text-text-secondary tabular-nums">
            {dayEvents.length} {dayEvents.length === 1 ? "Task" : "Tasks"} for today
          </span>
        </div>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="text-[13px] text-text/90 underline decoration-white/35 underline-offset-4 transition hover:text-gold-light hover:decoration-gold/60"
        >
          Add an Event
        </button>
      </div>

      {/* Desktop / Tablet horizontal timeline */}
      <div className="hidden sm:block overflow-x-auto pb-2">
        <div ref={trackRef} className="relative min-w-[780px]">
          {/* Hour axis labels */}
          <div className="relative mb-5 flex items-center justify-between text-[11px] font-medium tracking-wide text-text-secondary/80 tabular-nums">
            {HOURS.map((hr) => (
              <span key={hr} className="w-10 text-center first:text-left last:text-right">
                {formatHourLabel(hr)}
              </span>
            ))}
          </div>

          {/* Gridlines + Pills stage */}
          <div className="relative" style={{ height: `${trackHeight}px` }}>
            {/* Faint vertical gridlines */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex justify-between px-1"
            >
              {HOURS.map((hr) => (
                <div
                  key={hr}
                  className="h-full w-px bg-gradient-to-b from-white/[0.05] via-white/[0.03] to-transparent"
                />
              ))}
            </div>

            {/* Live current-time gold vertical indicator */}
            <div
              aria-hidden="true"
              style={{ left: `${nowPct}%` }}
              className="pointer-events-none absolute top-0 bottom-0 z-20 flex flex-col items-center"
            >
              <span className="h-2.5 w-2.5 -translate-y-1 rounded-full bg-gold-light shadow-[0_0_12px_rgba(255,201,92,0.9)]" />
              <div className="h-full w-px bg-gradient-to-b from-gold/80 via-gold/30 to-transparent" />
            </div>

            {/* Packed pills */}
            {packed.map(({ event, row }) => (
              <TimelinePill
                key={event.id}
                event={event}
                rowIndex={row}
                trackWidthPx={trackRef.current?.clientWidth ?? 860}
                onSelect={setSelectedEvent}
                onDragHours={(id, start, end) =>
                  updateEvent(id, { startHour: start, endHour: end })
                }
                onResizeEndHour={(id, end) => updateEvent(id, { endHour: end })}
              />
            ))}

            {dayEvents.length === 0 && (
              <div className="flex h-full items-center justify-center text-[13px] text-text-secondary">
                No blocks scheduled for this date. Click &ldquo;Add an Event&rdquo; to plan your day.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile vertical agenda (purpose-built, not shrunken desktop) */}
      <div className="space-y-3 sm:hidden">
        {dayEvents
          .slice()
          .sort((a, b) => a.startHour - b.startHour)
          .map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => setSelectedEvent(ev)}
              className="glass-pill flex w-full items-center justify-between gap-3 rounded-[20px] px-3.5 py-3 text-left"
            >
              <div className="flex min-w-0 items-center gap-3">
                <IconTile size="sm">
                  <EventGlyph icon={ev.icon} />
                </IconTile>
                <div className="min-w-0">
                  <p className="truncate text-[14px] text-text">{ev.title}</p>
                  <p className="text-[12px] text-text-secondary tabular-nums">
                    {formatHourLabel(ev.startHour)} – {formatHourLabel(ev.endHour)}
                  </p>
                </div>
              </div>
              <PriorityPill priority={ev.priority} compact />
            </button>
          ))}
        {dayEvents.length === 0 && (
          <p className="py-6 text-center text-[13px] text-text-secondary">
            Nothing scheduled for this day yet.
          </p>
        )}
      </div>

      {/* Add Event Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Schedule Timeline Block"
        subtitle="Add a task, focus session, meeting, or break to your daily plan."
      >
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Title
            </label>
            <GlassInput
              required
              placeholder="e.g., Design System Critique"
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
                <option value="task">Task</option>
                <option value="focus">Focus Session</option>
                <option value="event">Event / Call</option>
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
                <option value="low">Low Priority</option>
                <option value="important">Important</option>
                <option value="high">High Priority</option>
              </GlassSelect>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Start Time
              </label>
              <GlassSelect
                value={startHour}
                onChange={(e) => setStartHour(e.target.value)}
              >
                {Array.from({ length: 24 }, (_, i) => 8 + i * 0.5).map((h) => (
                  <option key={h} value={String(h)}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </GlassSelect>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                End Time
              </label>
              <GlassSelect
                value={endHour}
                onChange={(e) => setEndHour(e.target.value)}
              >
                {Array.from({ length: 24 }, (_, i) => 8.5 + i * 0.5).map((h) => (
                  <option key={h} value={String(h)}>
                    {formatHourLabel(h)}
                  </option>
                ))}
              </GlassSelect>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Notes (optional)
            </label>
            <GlassTextarea
              rows={2}
              placeholder="Key outcomes or links..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <GlassButton type="button" onClick={() => setAddModalOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">Add to Timeline</SteelButton>
          </div>
        </form>
      </Modal>

      {/* Event Detail Modal */}
      <Modal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title ?? ""}
        subtitle={
          selectedEvent
            ? `${formatHourLabel(selectedEvent.startHour)} – ${formatHourLabel(selectedEvent.endHour)}`
            : undefined
        }
      >
        {selectedEvent && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <PriorityPill priority={selectedEvent.priority} />
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[12px] capitalize text-text-secondary">
                {selectedEvent.category}
              </span>
            </div>

            {selectedEvent.notes && (
              <p className="rounded-[18px] border border-white/[0.06] bg-white/[0.025] p-4 text-[14px] leading-relaxed text-text/85">
                {selectedEvent.notes}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <GlassButton
                type="button"
                onClick={() => {
                  deleteEvent(selectedEvent.id);
                  setSelectedEvent(null);
                }}
                className="text-priority-high hover:border-priority-high/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </GlassButton>

              <div className="flex gap-2">
                <SteelButton
                  type="button"
                  onClick={() => {
                    updateEvent(selectedEvent.id, {
                      completed: !selectedEvent.completed,
                    });
                    setSelectedEvent(null);
                  }}
                >
                  <Check className="h-4 w-4" />
                  {selectedEvent.completed ? "Mark Incomplete" : "Mark Complete"}
                </SteelButton>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
}

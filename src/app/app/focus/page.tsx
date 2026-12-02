"use client";

import React from "react";
import { Check, Pause, Play, RotateCcw, SkipForward, Zap } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn, formatDurationCompact, formatTimerClock } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassSelect,
  GlowOrb,
  SteelButton,
} from "@/components/ui/primitives";

const PRESETS = [25, 50, 90];

export default function FocusRoomPage() {
  const {
    tasks,
    focusSessions,
    focusTimer,
    toggleFocusTimer,
    resetFocusTimer,
    completeFocusSession,
    setFocusPlannedMinutes,
    setFocusTaskId,
    recordInterruption,
    attentionQuality,
  } = useMoment();

  const totalPlanned = focusTimer.plannedMinutes * 60;
  const remaining = Math.max(0, totalPlanned - focusTimer.elapsedSeconds);
  const selectedTask = tasks.find((t) => t.id === focusTimer.activeTaskId);

  return (
    <div className="space-y-8 pt-2">
      {/* Immersive Focus Stage */}
      <div className="relative flex min-h-[540px] flex-col items-center justify-between overflow-hidden rounded-[32px] border border-white/[0.07] bg-[#070708] px-6 py-10 text-center sm:p-12">
        {/* Pulsing amber orb centerpiece */}
        <GlowOrb
          active={focusTimer.isRunning}
          size="hero"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-45"
        />

        {/* Top bar inside Focus Room */}
        <div className="relative z-10 flex w-full max-w-2xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {PRESETS.map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => setFocusPlannedMinutes(mins)}
                className={cn(
                  "rounded-full border px-3.5 py-1 text-[12px] transition tabular-nums",
                  focusTimer.plannedMinutes === mins
                    ? "border-gold/45 bg-gold/15 text-gold-light"
                    : "border-white/10 bg-white/[0.03] text-text-secondary hover:text-text"
                )}
              >
                {mins}m
              </button>
            ))}
          </div>

          <div className="w-full sm:w-64">
            <GlassSelect
              aria-label="Select focus task"
              value={focusTimer.activeTaskId ?? ""}
              onChange={(e) => setFocusTaskId(e.target.value || null)}
              className="rounded-full py-1.5 text-[12.5px]"
            >
              <option value="">Free Focus Session</option>
              {tasks
                .filter((t) => t.status !== "done")
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
            </GlassSelect>
          </div>
        </div>

        {/* Centerpiece Timer */}
        <div className="relative z-10 my-10">
          <p className="text-[12.5px] uppercase tracking-[0.2em] text-gold-light/85">
            {focusTimer.isRunning ? "Session active" : "Ready when you are"}
          </p>
          <div className="mt-4 font-display text-[84px] font-light leading-none tracking-[-0.04em] text-text tabular-nums sm:text-[132px]">
            {formatTimerClock(remaining)}
          </div>
          <p className="mt-4 text-[15px] text-text-secondary">
            {selectedTask ? selectedTask.title : "Uninterrupted deep work block"}
          </p>
        </div>

        {/* Controls */}
        <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
          <SteelButton
            type="button"
            onClick={toggleFocusTimer}
            className="px-7 py-3 text-[14px]"
          >
            {focusTimer.isRunning ? (
              <>
                <Pause className="h-4 w-4 fill-current" /> Pause
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" /> Start Session
              </>
            )}
          </SteelButton>

          <GlassButton type="button" onClick={completeFocusSession}>
            <Check className="h-4 w-4 text-priority-important" /> Complete &amp; Log
          </GlassButton>

          <GlassButton type="button" onClick={recordInterruption}>
            <Zap className="h-4 w-4 text-gold-light" /> Log Distraction ({focusTimer.interruptionCount})
          </GlassButton>

          <GlassButton type="button" onClick={resetFocusTimer} title="Skip / Reset">
            <SkipForward className="h-4 w-4" />
            <RotateCcw className="h-3.5 w-3.5" />
          </GlassButton>
        </div>
      </div>

      {/* Recent Focus Log */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard className="p-6 lg:col-span-4">
          <p className="text-[13px] text-text-secondary">Session Attention Index</p>
          <p className="mt-3 font-display text-[48px] font-light leading-none text-text tabular-nums">
            {attentionQuality}%
          </p>
          <p className="mt-3 text-[12.5px] leading-relaxed text-text-secondary">
            Computed from session completion ratio, pause counts ({focusTimer.pauseCount}), and logged interruptions ({focusTimer.interruptionCount}).
          </p>
        </GlassCard>

        <GlassCard variant="flat" className="p-6 lg:col-span-8">
          <h2 className="mb-4 font-display text-[18px] text-text">
            Logged Focus Sessions
          </h2>
          <div className="space-y-2.5">
            {focusSessions.map((s) => (
              <div
                key={s.id}
                className="glass-pill flex flex-wrap items-center justify-between gap-3 rounded-[18px] px-4 py-3 text-[13px]"
              >
                <div>
                  <p className="text-text">{s.label}</p>
                  <p className="text-[11.5px] text-text-secondary tabular-nums">
                    {s.date} · {s.pauseCount} pauses · {s.interruptionCount} interruptions
                  </p>
                </div>
                <span className="rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[12px] text-gold-light tabular-nums">
                  {formatDurationCompact(s.durationSeconds)}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import { Pause, Play } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useMoment } from "@/context/MomentContext";
import { formatDurationCompact } from "@/lib/utils";
import { GlassCard } from "@/components/ui/primitives";

export function DeepWorkWidget() {
  const { dayFocusSeconds, focusTimer, toggleFocusTimer } = useMoment();
  const shouldReduce = useReducedMotion();

  const formatted = formatDurationCompact(dayFocusSeconds);

  return (
    <GlassCard
      hover
      className="relative flex min-h-[208px] flex-col justify-between overflow-hidden p-6"
    >
      {/* Dramatic top-right warm amber-white orb beaming diagonally */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldReduce
            ? undefined
            : focusTimer.isRunning
            ? { scale: [1, 1.12, 1], opacity: [0.9, 1, 0.9] }
            : { scale: [1, 1.04, 1], opacity: [0.82, 0.94, 0.82] }
        }
        transition={{
          duration: focusTimer.isRunning ? 2.2 : 5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="pointer-events-none absolute -right-10 -top-12 h-56 w-56 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 65% 32%, #FFF7DB 0%, #FFD27A 22%, #E8A93A 44%, rgba(168,106,18,0.22) 66%, transparent 78%)",
          filter: "blur(10px)",
        }}
      />
      {/* Diagonal soft light cone */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-2 h-44 w-44 rotate-[-28deg] opacity-60"
        style={{
          background:
            "conic-gradient(from 200deg at 80% 18%, rgba(255,210,122,0.45), rgba(232,169,58,0.08) 42deg, transparent 85deg)",
          filter: "blur(12px)",
        }}
      />

      {/* Header row */}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-[18px] font-normal tracking-[-0.01em] text-text/95">
            Deep Work Time
          </h3>
          {focusTimer.isRunning && (
            <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium text-gold-light">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-light" />
              Session running
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={toggleFocusTimer}
          aria-label={focusTimer.isRunning ? "Pause deep work session" : "Start deep work session"}
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#F5F3EF] text-[#111214] shadow-[0_6px_22px_rgba(255,210,122,0.45)] transition hover:scale-105 active:scale-95"
        >
          {focusTimer.isRunning ? (
            <Pause className="h-4 w-4 fill-current" />
          ) : (
            <Play className="ml-0.5 h-4 w-4 fill-current" />
          )}
        </button>
      </div>

      {/* Hero bottom-left metric */}
      <div className="relative z-10 mt-10 flex items-end justify-between">
        <span className="font-display text-[44px] font-light leading-none tracking-[-0.03em] text-text tabular-nums sm:text-[48px]">
          {formatted}
        </span>
      </div>
    </GlassCard>
  );
}

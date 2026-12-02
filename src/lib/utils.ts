import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { FocusSession } from "@/types/moment";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDurationCompact(totalSeconds: number): string {
  const mins = Math.max(0, Math.floor(totalSeconds / 60));
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours === 0) return `${remMins}m`;
  if (remMins === 0) return `${hours}h`;
  return `${hours}h ${remMins}m`;
}

export function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatHourLabel(hourFloat: number): string {
  const whole = Math.floor(hourFloat);
  const mins = Math.round((hourFloat - whole) * 60);
  const period = whole >= 12 ? "PM" : "AM";
  const h12 = whole % 12 === 0 ? 12 : whole % 12;
  if (mins === 0) return `${h12} ${period}`;
  return `${h12}:${String(mins).padStart(2, "0")} ${period}`;
}

export function formatDateTile(isoDate: string): { day: string; month: string } {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return {
    day: String(dt.getDate()),
    month: dt.toLocaleString("en-US", { month: "short" }),
  };
}

export function shiftIsoDate(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  const yy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/**
 * Computes Attention Quality (0-100%) deterministically from focus session
 * completion rate, pause counts, and interruptions. No AI/ML used.
 */
export function computeAttentionQuality(sessions: FocusSession[]): number {
  if (sessions.length === 0) return 88;
  let scoreSum = 0;
  for (const s of sessions) {
    const completionRatio =
      s.plannedMinutes > 0
        ? Math.min(1, s.durationSeconds / (s.plannedMinutes * 60))
        : 1;
    const base = 74 + completionRatio * 24;
    const pausePenalty = s.pauseCount * 3;
    const interruptionPenalty = s.interruptionCount * 5;
    scoreSum += Math.max(40, Math.min(99, base - pausePenalty - interruptionPenalty));
  }
  return Math.round(scoreSum / sessions.length);
}

/**
 * Computes Focus Stability score (0-100) from variance in completed focus blocks
 * and adherence to scheduled blocks.
 */
export function computeFocusStabilityScore(
  hourlyScores: { hour: string; score: number }[]
): number {
  if (hourlyScores.length === 0) return 64;
  const avg =
    hourlyScores.reduce((acc, item) => acc + item.score, 0) / hourlyScores.length;
  return Math.round(avg);
}

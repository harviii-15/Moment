"use client";

import React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMoment } from "@/context/MomentContext";
import { WEEKLY_FOCUS_CHART } from "@/lib/mock-data";
import { cn, formatDurationCompact } from "@/lib/utils";
import { FocusStabilityWidget } from "@/components/dashboard/FocusStabilityWidget";
import { AttentionQualityWidget } from "@/components/dashboard/AttentionQualityWidget";
import { CountUpNumber, GlassCard } from "@/components/ui/primitives";

const MONTHLY_HEATMAP = [
  [1, 3, 2, 4, 3, 2, 1],
  [2, 4, 3, 4, 2, 1, 2],
  [3, 3, 4, 2, 4, 3, 1],
  [2, 4, 4, 3, 4, 2, 3],
  [3, 2, 4, 4, 3, 1, 2],
];

export default function InsightsPage() {
  const { focusSessions, tasks, habits } = useMoment();

  const totalFocusSec = focusSessions.reduce((a, b) => a + b.durationSeconds, 0);
  const completedTasks = tasks.filter((t) => t.status === "done").length;
  const maxStreak = habits.reduce((m, h) => Math.max(m, h.streak), 0);

  return (
    <div className="space-y-6 pt-2">
      <div>
        <p className="text-[13px] text-text-secondary">
          Deterministic telemetry · Plain-formula calculations
        </p>
        <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
          Insights
        </h1>
      </div>

      {/* Top KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GlassCard className="p-6">
          <p className="text-[13px] text-text-secondary">Total Logged Focus</p>
          <p className="mt-4 font-display text-[40px] font-light text-text tabular-nums">
            {formatDurationCompact(totalFocusSec)}
          </p>
        </GlassCard>
        <GlassCard className="p-6">
          <p className="text-[13px] text-text-secondary">Tasks Shipped</p>
          <p className="mt-4 font-display text-[40px] font-light text-text tabular-nums">
            <CountUpNumber value={completedTasks} />
            <span className="ml-1 text-[18px] text-text-secondary">
              / {tasks.length}
            </span>
          </p>
        </GlassCard>
        <GlassCard className="p-6">
          <p className="text-[13px] text-text-secondary">Longest Active Streak</p>
          <p className="mt-4 font-display text-[40px] font-light text-gold-light tabular-nums">
            <CountUpNumber value={maxStreak} suffix="d" />
          </p>
        </GlassCard>
        <AttentionQualityWidget />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <FocusStabilityWidget />
        </div>

        <GlassCard className="p-6 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-[18px] text-text">
                Weekly Deep Work Breakdown
              </h2>
              <p className="text-[12px] text-text-secondary">
                Minutes per day across the current week
              </p>
            </div>
          </div>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_FOCUS_CHART}>
                <CartesianGrid
                  stroke="rgba(255,255,255,0.04)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  stroke="#8E9094"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#8E9094"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: "rgba(255,255,255,0.03)" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as {
                      day: string;
                      minutes: number;
                      quality: number;
                    };
                    return (
                      <div className="glass-pill rounded-[12px] px-3 py-2 text-[12px]">
                        <p className="font-medium text-text">{d.day}</p>
                        <p className="text-gold-light tabular-nums">
                          {d.minutes} mins · {d.quality}% quality
                        </p>
                      </div>
                    );
                  }}
                />
                <Bar dataKey="minutes" radius={[10, 10, 6, 6]} maxBarSize={32}>
                  {WEEKLY_FOCUS_CHART.map((entry, idx) => (
                    <Cell
                      key={entry.day}
                      fill={idx % 2 === 1 ? "#E8A93A" : "#4E5664"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      {/* Area Trend + Heatmap */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <GlassCard variant="flat" className="p-6 lg:col-span-6">
          <h2 className="font-display text-[18px] text-text">
            Attention Quality Trend
          </h2>
          <p className="mb-4 text-[12px] text-text-secondary">
            7-day uninterrupted session quality index
          </p>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_FOCUS_CHART}>
                <defs>
                  <linearGradient id="insQualityArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFC95C" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#FFC95C" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="day"
                  stroke="#8E9094"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  domain={[60, 100]}
                  stroke="#8E9094"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const d = payload[0].payload as { day: string; quality: number };
                    return (
                      <div className="glass-pill rounded-[10px] px-3 py-1.5 text-[12px] text-text">
                        {d.day}: {d.quality}%
                      </div>
                    );
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="quality"
                  stroke="#E8A93A"
                  strokeWidth={2}
                  fill="url(#insQualityArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard className="p-6 lg:col-span-6">
          <h2 className="font-display text-[18px] text-text">
            Focus Activity Heatmap
          </h2>
          <p className="mb-5 text-[12px] text-text-secondary">
            5-week daily concentration intensity
          </p>
          <div className="grid grid-cols-7 gap-2.5">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
              <span
                key={d}
                className="text-center text-[11px] text-text-tertiary"
              >
                {d}
              </span>
            ))}
            {MONTHLY_HEATMAP.flat().map((lvl, idx) => (
              <div
                key={idx}
                className={cn(
                  "h-7 rounded-[10px] border border-white/[0.05]",
                  lvl === 1 && "bg-white/[0.04]",
                  lvl === 2 && "bg-gold/20",
                  lvl === 3 && "bg-gold/45",
                  lvl === 4 && "bg-gold-light/85 shadow-[0_0_12px_rgba(232,169,58,0.35)]"
                )}
              />
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

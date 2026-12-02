"use client";

import React from "react";
import {
  Bar,
  BarChart,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useMoment } from "@/context/MomentContext";
import { GlassCard } from "@/components/ui/primitives";

function PeakBadge({ viewBox }: { viewBox?: { x?: number; y?: number } }) {
  const x = (viewBox?.x ?? 0) + 12;
  const y = (viewBox?.y ?? 42) - 14;
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect
        x={0}
        y={0}
        width={90}
        height={26}
        rx={13}
        fill="#F5F3EF"
        style={{ filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.45))" }}
      />
      <text
        x={45}
        y={16.5}
        textAnchor="middle"
        fill="#141517"
        fontSize={11}
        fontWeight={600}
        fontFamily="var(--font-inter), sans-serif"
      >
        Peak: 11 am
      </text>
    </g>
  );
}

export function FocusStabilityWidget() {
  const { hourlyStability, stabilityScore } = useMoment();

  return (
    <GlassCard
      hover
      className="relative flex min-h-[208px] flex-col justify-between overflow-hidden p-6"
    >
      {/* Subtle cool-silver top-center ambient wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 -top-12 h-28 rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(160,175,205,0.22) 0%, transparent 72%)",
          filter: "blur(16px)",
        }}
      />

      {/* Header */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <h3 className="font-display text-[18px] font-normal tracking-[-0.01em] text-text/95">
          Focus Stability
        </h3>
        <span className="rounded-full border border-white/[0.08] bg-white/[0.045] px-3.5 py-1.5 text-[12px] text-text/80 tabular-nums">
          Current Score: <span className="font-medium text-text">{stabilityScore}</span>
        </span>
      </div>

      {/* Capsule Bar Chart */}
      <div className="relative z-10 mt-3 h-[126px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={hourlyStability}
            margin={{ top: 14, right: 6, left: 6, bottom: 0 }}
            barCategoryGap="22%"
          >
            <defs>
              <linearGradient id="capsuleGold" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FFE196" stopOpacity={0.96} />
                <stop offset="55%" stopColor="#D7942A" stopOpacity={0.65} />
                <stop offset="100%" stopColor="#2A1E0E" stopOpacity={0.08} />
              </linearGradient>
              <linearGradient id="capsuleGraphite" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#778294" stopOpacity={0.85} />
                <stop offset="55%" stopColor="#454C58" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#1B1D20" stopOpacity={0.06} />
              </linearGradient>
            </defs>
            <XAxis dataKey="hour" hide />
            <YAxis domain={[0, 100]} hide />
            <Tooltip
              cursor={{ fill: "rgba(255,255,255,0.03)", radius: 10 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const pt = payload[0].payload as { hour: string; score: number };
                return (
                  <div className="glass-pill rounded-[12px] px-3 py-1.5 text-[12px] text-text shadow-xl">
                    <span className="text-text-secondary">{pt.hour}:</span>{" "}
                    <span className="font-medium tabular-nums">{pt.score} stability</span>
                  </div>
                );
              }}
            />
            <ReferenceLine
              y={58}
              stroke="rgba(255,255,255,0.28)"
              strokeDasharray="4 4"
              label={<PeakBadge />}
            />
            <Bar
              dataKey="score"
              radius={[10, 10, 8, 8]}
              maxBarSize={24}
              animationDuration={850}
            >
              {hourlyStability.map((entry, idx) => (
                <Cell
                  key={entry.hour}
                  fill={
                    entry.highlight || idx % 2 === 1
                      ? "url(#capsuleGold)"
                      : "url(#capsuleGraphite)"
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </GlassCard>
  );
}

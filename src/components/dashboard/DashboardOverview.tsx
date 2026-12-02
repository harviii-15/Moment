"use client";

import React, { useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  FolderCheck,
  Plus,
  RotateCcw,
} from "lucide-react";
import { motion } from "motion/react";
import { useMoment } from "@/context/MomentContext";
import { cn, formatDateTile } from "@/lib/utils";
import { GlassButton, IconTile, SteelButton } from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import { DeepWorkWidget } from "./DeepWorkWidget";
import { AttentionQualityWidget } from "./AttentionQualityWidget";
import { FocusStabilityWidget } from "./FocusStabilityWidget";
import { DailyTimeline } from "./DailyTimeline";
import {
  DailyPrioritiesWidget,
  FocusInsightsWidget,
  HabitOverviewWidget,
  UpcomingTasksWidget,
} from "./BelowFoldWidgets";
import type { WidgetId } from "@/types/moment";

const WIDGET_LABELS: Record<WidgetId, { title: string; group: "top" | "bottom" }> = {
  deep_work: { title: "Deep Work Time", group: "top" },
  attention_quality: { title: "Attention Quality", group: "top" },
  focus_stability: { title: "Focus Stability", group: "top" },
  daily_priorities: { title: "Today's Priorities & Highlight", group: "bottom" },
  upcoming_tasks: { title: "Upcoming Tasks & Deadlines", group: "bottom" },
  habit_overview: { title: "Habit Rhythm", group: "bottom" },
  focus_insights: { title: "Focus Insights", group: "bottom" },
};

export function DashboardOverview({ previewMode = false }: { previewMode?: boolean }) {
  const {
    activeDate,
    shiftDate,
    tasks,
    layout,
    toggleWidgetVisibility,
    moveWidgetOrder,
    resetLayout,
  } = useMoment();

  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const dateTile = formatDateTile(activeDate);
  const dailyGoals = tasks.filter((t) => t.isDailyGoal);
  const completedGoals = dailyGoals.filter((t) => t.status === "done").length;
  const totalGoals = Math.max(dailyGoals.length, 5);

  const allPreviousDone = completedGoals >= 2;
  const statusHeading = allPreviousDone
    ? "Keep it going!"
    : "Steady momentum ahead";
  const statusDetail = allPreviousDone
    ? "You've completed all previous tasks!"
    : `${totalGoals - completedGoals} daily goals left for today.`;

  const isVisible = (id: WidgetId) => layout.visibleWidgets.includes(id);

  const topOrder = layout.widgetOrder.filter(
    (w) => WIDGET_LABELS[w].group === "top" && isVisible(w)
  );
  const bottomOrder = layout.widgetOrder.filter(
    (w) => WIDGET_LABELS[w].group === "bottom" && isVisible(w)
  );

  const hiddenWidgets = layout.widgetOrder.filter((w) => !isVisible(w));

  return (
    <div className="space-y-6">
      {/* B. Hero Header */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col justify-between gap-6 pt-2 lg:flex-row lg:items-end"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
          <div>
            <p className="text-[13px] font-normal text-text-secondary">
              Your daily plan
            </p>
            <h1 className="mt-1 font-display text-[36px] font-light leading-[1.08] tracking-[-0.03em] text-text sm:text-[44px]">
              Stay on Track Today
            </h1>
          </div>

          <span
            aria-hidden="true"
            className="hidden h-12 w-px bg-white/[0.08] sm:block"
          />

          {/* Glass 3D-style status module */}
          <div className="flex items-center gap-3.5">
            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-[15px] border border-white/15 bg-gradient-to-b from-[#3A3D42] via-[#222428] to-[#141518] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_12px_24px_-10px_rgba(0,0,0,0.85)]">
              <FolderCheck className="h-5 w-5 text-text/90" />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[#111214] shadow">
                <Check className="h-2.5 w-2.5 stroke-[3]" />
              </span>
            </div>
            <div>
              <p className="text-[15px] font-medium text-text">
                {statusHeading}
              </p>
              <p className="text-[13px] text-text-secondary">{statusDetail}</p>
            </div>
          </div>
        </div>

        {/* Right Controls: + Add Widget & Steel Customize Pill */}
        <div className="flex items-center gap-4 self-start lg:self-end">
          <button
            type="button"
            onClick={() => !previewMode && setAddWidgetOpen(true)}
            className="group inline-flex items-center gap-2.5 text-[13px] font-medium text-text/90 transition hover:text-text"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F5F3EF] text-[#111214] shadow-[0_6px_18px_rgba(255,255,255,0.18)] transition group-hover:scale-105">
              <Plus className="h-4 w-4 stroke-[2.4]" />
            </span>
            <span>Add Widget</span>
          </button>

          <SteelButton
            type="button"
            onClick={() => !previewMode && setCustomizeOpen(true)}
            className="px-5 py-2 text-[13px]"
          >
            Customize
          </SteelButton>
        </div>
      </motion.section>

      {/* C. Daily Goals Strip between two hairline dividers */}
      <section
        aria-label="Daily Goals Summary"
        className="flex items-center justify-between gap-4 border-y border-white/[0.07] py-4"
      >
        <div className="flex items-center gap-4">
          <div className="icon-tile flex h-12 w-12 flex-col items-center justify-center rounded-[14px] leading-tight">
            <span className="text-[14px] font-medium text-text tabular-nums">
              {dateTile.day}
            </span>
            <span className="text-[11px] text-text-secondary">
              {dateTile.month}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-2.5">
            <span className="text-[14px] text-text-secondary">
              Your Daily Goals
            </span>
            <span className="text-[14px] font-medium text-text tabular-nums">
              {completedGoals}/{totalGoals}{" "}
              <span className="font-normal text-text-secondary">completed</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <IconTile
            onClick={() => shiftDate(-1)}
            ariaLabel="Previous day"
            size="sm"
            className="h-9 w-9 rounded-[12px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
          </IconTile>
          <IconTile
            onClick={() => shiftDate(1)}
            ariaLabel="Next day"
            size="sm"
            className="h-9 w-9 rounded-[12px]"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </IconTile>
        </div>
      </section>

      {/* D. Three Insight Widgets (1/4, 1/4, 1/2 on desktop; tablet reflow; mobile snap carousel) */}
      {topOrder.length > 0 && (
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08 }}
          aria-label="Focus Insights Summary"
          className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-12"
        >
          {topOrder.map((widgetId) => {
            if (widgetId === "deep_work") {
              return (
                <div
                  key={widgetId}
                  className="min-w-[84%] snap-start md:min-w-0 lg:col-span-3"
                >
                  <DeepWorkWidget />
                </div>
              );
            }
            if (widgetId === "attention_quality") {
              return (
                <div
                  key={widgetId}
                  className="min-w-[84%] snap-start md:min-w-0 lg:col-span-3"
                >
                  <AttentionQualityWidget />
                </div>
              );
            }
            return (
              <div
                key={widgetId}
                className="min-w-[92%] snap-start md:col-span-2 md:min-w-0 lg:col-span-6"
              >
                <FocusStabilityWidget />
              </div>
            );
          })}
        </motion.section>
      )}

      {/* E. Daily Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.14 }}
      >
        <DailyTimeline />
      </motion.div>

      {/* F. Below the fold (varied proportions & surfaces) */}
      {!previewMode && bottomOrder.length > 0 && (
        <section
          aria-label="Priorities, Tasks, Habits, and Weekly Focus"
          className="grid grid-cols-1 gap-4 pt-2 lg:grid-cols-12"
        >
          {bottomOrder.map((widgetId) => {
            if (widgetId === "daily_priorities") {
              return (
                <div key={widgetId} className="lg:col-span-5">
                  <DailyPrioritiesWidget />
                </div>
              );
            }
            if (widgetId === "upcoming_tasks") {
              return (
                <div key={widgetId} className="lg:col-span-7">
                  <UpcomingTasksWidget />
                </div>
              );
            }
            if (widgetId === "habit_overview") {
              return (
                <div key={widgetId} className="lg:col-span-7">
                  <HabitOverviewWidget />
                </div>
              );
            }
            return (
              <div key={widgetId} className="lg:col-span-5">
                <FocusInsightsWidget />
              </div>
            );
          })}
        </section>
      )}

      {/* Add Widget Modal */}
      <Modal
        open={addWidgetOpen}
        onClose={() => setAddWidgetOpen(false)}
        title="Add Dashboard Widget"
        subtitle="Enable any hidden telemetry or planning card on your overview."
      >
        <div className="space-y-2.5">
          {hiddenWidgets.length === 0 ? (
            <p className="rounded-[18px] border border-white/[0.06] bg-white/[0.03] p-5 text-center text-[13px] text-text-secondary">
              All available widgets are already visible on your dashboard. Use{" "}
              <span className="text-text">Customize</span> to reorder or hide cards.
            </p>
          ) : (
            hiddenWidgets.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  toggleWidgetVisibility(w);
                  setAddWidgetOpen(false);
                }}
                className="glass-pill flex w-full items-center justify-between rounded-[16px] px-4 py-3 text-left text-[14px] text-text hover:border-gold/30"
              >
                <span>{WIDGET_LABELS[w].title}</span>
                <span className="inline-flex items-center gap-1 text-[12px] text-gold-light">
                  <Plus className="h-3.5 w-3.5" /> Add
                </span>
              </button>
            ))
          )}
        </div>
      </Modal>

      {/* Customize Layout Modal */}
      <Modal
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        title="Customize Overview Layout"
        subtitle="Toggle visibility and reorder cards. Changes save to your workspace."
      >
        <div className="space-y-2">
          {layout.widgetOrder.map((w, index) => {
            const visible = isVisible(w);
            return (
              <div
                key={w}
                className={cn(
                  "flex items-center justify-between rounded-[16px] border px-4 py-3",
                  visible
                    ? "border-white/10 bg-surface-2/80"
                    : "border-white/[0.04] bg-surface-1/50 opacity-60"
                )}
              >
                <span className="text-[13.5px] text-text">
                  {WIDGET_LABELS[w].title}
                </span>
                <div className="flex items-center gap-1.5">
                  <IconTile
                    size="sm"
                    onClick={() => moveWidgetOrder(w, "up")}
                    ariaLabel="Move up"
                    className={index === 0 ? "opacity-30 pointer-events-none" : ""}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </IconTile>
                  <IconTile
                    size="sm"
                    onClick={() => moveWidgetOrder(w, "down")}
                    ariaLabel="Move down"
                    className={
                      index === layout.widgetOrder.length - 1
                        ? "opacity-30 pointer-events-none"
                        : ""
                    }
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </IconTile>
                  <IconTile
                    size="sm"
                    onClick={() => toggleWidgetVisibility(w)}
                    ariaLabel={visible ? "Hide widget" : "Show widget"}
                  >
                    {visible ? (
                      <Eye className="h-3.5 w-3.5 text-gold-light" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-text-secondary" />
                    )}
                  </IconTile>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between pt-2">
          <GlassButton type="button" onClick={resetLayout}>
            <RotateCcw className="h-3.5 w-3.5" /> Reset default
          </GlassButton>
          <SteelButton type="button" onClick={() => setCustomizeOpen(false)}>
            Done
          </SteelButton>
        </div>
      </Modal>
    </div>
  );
}

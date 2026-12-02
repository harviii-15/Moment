"use client";

import React, { useState } from "react";
import { Check, Plus, Target } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassTextarea,
  SteelButton,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";

export default function GoalsPage() {
  const { goals, addGoal, toggleMilestone } = useMoment();
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Craft & Product");
  const [targetDate, setTargetDate] = useState("2026-12-01");
  const [milestonesText, setMilestonesText] = useState(
    "Define clear scope\nComplete first milestone\nReview & ship"
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal(
      title.trim(),
      category.trim(),
      targetDate,
      milestonesText.split("\n")
    );
    setTitle("");
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-text-secondary">Long-horizon outcomes</p>
          <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
            Goals
          </h1>
        </div>
        <SteelButton onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> New Goal
        </SteelButton>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {goals.map((goal) => {
          const r = 38;
          const circ = Math.PI * r; // Semi-circular progress arc
          const offset = circ - (goal.progress / 100) * circ;

          return (
            <GlassCard key={goal.id} hover className="flex flex-col justify-between p-6">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="rounded-full border border-gold/25 bg-gold/10 px-3 py-0.5 text-[11px] text-gold-light">
                    {goal.category}
                  </span>
                  <span className="text-[12px] text-text-secondary tabular-nums">
                    Due {goal.targetDate}
                  </span>
                </div>

                {/* Progress Arc */}
                <div className="mt-5 flex flex-col items-center">
                  <svg width="110" height="62" viewBox="0 0 110 62">
                    <path
                      d="M 17 54 A 38 38 0 0 1 93 54"
                      fill="none"
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 17 54 A 38 38 0 0 1 93 54"
                      fill="none"
                      stroke="#E8A93A"
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
                      style={{ filter: "drop-shadow(0 0 10px rgba(232,169,58,0.55))" }}
                    />
                  </svg>
                  <span className="-mt-6 font-display text-[30px] font-light text-text tabular-nums">
                    {goal.progress}%
                  </span>
                </div>

                <h2 className="mt-4 text-center font-display text-[20px] font-normal text-text">
                  {goal.title}
                </h2>
              </div>

              <div className="mt-6 space-y-2 border-t border-white/[0.06] pt-4">
                {goal.milestones.map((ms) => (
                  <button
                    key={ms.id}
                    type="button"
                    onClick={() => toggleMilestone(goal.id, ms.id)}
                    className="flex w-full items-center gap-3 rounded-[12px] px-2 py-1.5 text-left text-[13px] transition hover:bg-white/[0.04]"
                  >
                    <span
                      className={cn(
                        "flex h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border transition",
                        ms.completed
                          ? "border-gold bg-gold text-bg shadow-[0_0_8px_rgba(232,169,58,0.55)]"
                          : "border-white/25"
                      )}
                    >
                      {ms.completed && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                    </span>
                    <span
                      className={cn(
                        ms.completed
                          ? "text-text-secondary line-through"
                          : "text-text/90"
                      )}
                    >
                      {ms.title}
                    </span>
                  </button>
                ))}
              </div>
            </GlassCard>
          );
        })}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Define New Goal"
        subtitle="Add measurable milestones to calculate progress automatically."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Goal Title
            </label>
            <GlassInput
              required
              placeholder="e.g., Publish quarterly design audit"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Category
              </label>
              <GlassInput
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Target Date
              </label>
              <GlassInput
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Milestones (one per line)
            </label>
            <GlassTextarea
              rows={3}
              value={milestonesText}
              onChange={(e) => setMilestonesText(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" onClick={() => setCreateOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">
              <Target className="h-3.5 w-3.5" /> Save Goal
            </SteelButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

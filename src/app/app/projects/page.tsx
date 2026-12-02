"use client";

import React, { useState } from "react";
import { Calendar, Check, FolderKanban, Plus } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassSelect,
  GlassTextarea,
  PriorityPill,
  SteelButton,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import type { Project } from "@/types/moment";

export default function ProjectsPage() {
  const { projects, tasks, addProject, toggleTaskDone } = useMoment();
  const [selectedProject, setSelectedProject] = useState<Project | null>(
    projects[0] ?? null
  );
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [color, setColor] = useState("#E8A93A");
  const [dueDate, setDueDate] = useState("2026-11-15");

  const activeProject =
    projects.find((p) => p.id === selectedProject?.id) ?? projects[0] ?? null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addProject({
      title: title.trim(),
      description: desc.trim(),
      status: "active",
      color,
      startDate: "2026-10-07",
      dueDate,
    });
    setTitle("");
    setDesc("");
    setCreateOpen(false);
  };

  return (
    <div className="space-y-7 pt-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-text-secondary">Multi-week initiatives</p>
          <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
            Projects
          </h1>
        </div>
        <SteelButton onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> New Project
        </SteelButton>
      </div>

      {/* Project Cards Grid with Glowing Progress Rings */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((proj) => {
          const r = 24;
          const circ = 2 * Math.PI * r;
          const offset = circ - (proj.progress / 100) * circ;
          const projTasks = tasks.filter((t) => t.projectId === proj.id);
          const isSelected = activeProject?.id === proj.id;

          return (
            <GlassCard
              key={proj.id}
              hover
              onClick={() => setSelectedProject(proj)}
              className={cn(
                "p-6 transition",
                isSelected && "border-gold/35 shadow-[0_0_40px_-16px_rgba(232,169,58,0.45)]"
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <svg width="58" height="58" className="-rotate-90 shrink-0">
                    <circle
                      cx="29"
                      cy="29"
                      r={r}
                      stroke="rgba(255,255,255,0.08)"
                      strokeWidth="4.5"
                      fill="none"
                    />
                    <circle
                      cx="29"
                      cy="29"
                      r={r}
                      stroke={proj.color}
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray={circ}
                      strokeDashoffset={offset}
                      fill="none"
                      style={{ filter: `drop-shadow(0 0 6px ${proj.color}88)` }}
                    />
                  </svg>
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-text-secondary">
                      {proj.status}
                    </span>
                    <h2 className="font-display text-[19px] font-normal text-text">
                      {proj.title}
                    </h2>
                  </div>
                </div>
                <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-text/90 tabular-nums">
                  {proj.progress}%
                </span>
              </div>

              <p className="mt-4 line-clamp-2 text-[13px] leading-relaxed text-text-secondary">
                {proj.description}
              </p>

              {/* Glowing progress bar */}
              <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${proj.progress}%`,
                    backgroundColor: proj.color,
                    boxShadow: `0 0 12px ${proj.color}`,
                  }}
                />
              </div>

              <div className="mt-4 flex items-center justify-between text-[12px] text-text-secondary">
                <span className="tabular-nums">{projTasks.length} linked tasks</span>
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Calendar className="h-3.5 w-3.5" /> {proj.dueDate}
                </span>
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Horizontal Project Timeline (same pill style) */}
      <GlassCard variant="flat" className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-[18px] text-text">
              Project Roadmap Timeline
            </h2>
            <p className="text-[12px] text-text-secondary">
              Active delivery windows across Q4
            </p>
          </div>
          <span className="text-[12px] text-text-tertiary">Sep — Dec 2026</span>
        </div>

        <div className="space-y-3">
          {projects.map((proj, idx) => {
            const left = Math.min(55, idx * 14);
            const width = Math.max(30, Math.min(72, proj.progress * 0.65 + 22));
            return (
              <div key={proj.id} className="relative h-12 rounded-full bg-white/[0.025] px-2">
                <button
                  type="button"
                  onClick={() => setSelectedProject(proj)}
                  style={{ left: `${left}%`, width: `${width}%` }}
                  className="glass-pill absolute top-1 bottom-1 flex items-center justify-between gap-2 rounded-full px-3.5 text-left transition hover:border-white/20"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{
                        backgroundColor: proj.color,
                        boxShadow: `0 0 10px ${proj.color}`,
                      }}
                    />
                    <span className="truncate text-[13px] text-text">
                      {proj.title}
                    </span>
                  </div>
                  <span className="text-[11px] text-text-secondary tabular-nums">
                    {proj.dueDate}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Detailed Project View */}
      {activeProject && (
        <GlassCard className="p-6 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.07] pb-5">
            <div className="flex items-center gap-3.5">
              <div className="icon-tile flex h-11 w-11 items-center justify-center rounded-[14px]">
                <FolderKanban
                  className="h-5 w-5"
                  style={{ color: activeProject.color }}
                />
              </div>
              <div>
                <h2 className="font-display text-[22px] font-light text-text">
                  {activeProject.title}
                </h2>
                <p className="text-[13px] text-text-secondary">
                  {activeProject.description}
                </p>
              </div>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1 text-[12px] text-text-secondary tabular-nums">
              Target: {activeProject.dueDate}
            </span>
          </div>

          <div className="mt-5 space-y-2.5">
            {tasks
              .filter((t) => t.projectId === activeProject.id)
              .map((t) => {
                const done = t.status === "done";
                return (
                  <div
                    key={t.id}
                    className="glass-pill flex items-center justify-between gap-3 rounded-[16px] px-4 py-3"
                  >
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(t.id)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      <span
                        className={cn(
                          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                          done
                            ? "border-gold bg-gold text-bg"
                            : "border-white/25"
                        )}
                      >
                        {done && <Check className="h-3 w-3 stroke-[2.5]" />}
                      </span>
                      <span
                        className={cn(
                          "truncate text-[13.5px]",
                          done ? "text-text-secondary line-through" : "text-text"
                        )}
                      >
                        {t.title}
                      </span>
                    </button>
                    <PriorityPill priority={t.priority} compact />
                  </div>
                );
              })}
            {tasks.filter((t) => t.projectId === activeProject.id).length === 0 && (
              <p className="py-4 text-[13px] text-text-secondary">
                No tasks assigned to this project yet.
              </p>
            )}
          </div>
        </GlassCard>
      )}

      {/* Create Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="New Project"
        subtitle="Create an initiative with glowing progress tracking."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Project Name
            </label>
            <GlassInput
              required
              placeholder="e.g., Winter Print Monograph"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Scope / Description
            </label>
            <GlassTextarea
              rows={2}
              placeholder="What does done look like?"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Accent Color
              </label>
              <GlassSelect
                value={color}
                onChange={(e) => setColor(e.target.value)}
              >
                <option value="#E8A93A">Warm Gold</option>
                <option value="#4FD6A5">Sage Emerald</option>
                <option value="#6F8CFF">Slate Blue</option>
                <option value="#E86FA8">Rose Quartz</option>
              </GlassSelect>
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Target Date
              </label>
              <GlassInput
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" onClick={() => setCreateOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">Create Project</SteelButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Plus, UserPlus, Users } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassSelect,
  PriorityPill,
  SteelButton,
} from "@/components/ui/primitives";
import { Modal } from "@/components/ui/overlay";
import type { WorkspaceMember } from "@/types/moment";

export default function TeamsPage() {
  const {
    workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    createWorkspace,
    members,
    inviteMember,
    allProjects,
    allTasks,
    teamActivity,
  } = useMoment();

  const [wsModalOpen, setWsModalOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [wsName, setWsName] = useState("");
  const [memberName, setMemberName] = useState("");
  const [memberRole, setMemberRole] = useState<WorkspaceMember["role"]>("Editor");

  const teamProjects = allProjects.filter(
    (p) => p.workspaceId === activeWorkspace.id || p.workspaceId === "ws-northstar"
  );
  const teamTasks = allTasks.filter(
    (t) => t.workspaceId === activeWorkspace.id || t.workspaceId === "ws-northstar"
  );

  const handleCreateWs = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsName.trim()) return;
    createWorkspace(wsName.trim(), "team");
    setWsName("");
    setWsModalOpen(false);
  };

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    inviteMember(memberName.trim(), memberRole);
    setMemberName("");
    setInviteOpen(false);
  };

  return (
    <div className="space-y-6 pt-2">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[13px] text-text-secondary">
            Optional shared spaces · Personal workspace stays private
          </p>
          <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
            Team Workspaces
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <GlassButton onClick={() => setInviteOpen(true)}>
            <UserPlus className="h-4 w-4" /> Invite Member
          </GlassButton>
          <SteelButton onClick={() => setWsModalOpen(true)}>
            <Plus className="h-4 w-4" /> New Team Space
          </SteelButton>
        </div>
      </div>

      {/* Workspace Switcher & Stacked Avatars */}
      <GlassCard className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex flex-wrap items-center gap-2.5">
          {workspaces.map((ws) => (
            <button
              key={ws.id}
              type="button"
              onClick={() => setActiveWorkspaceId(ws.id)}
              className={cn(
                "rounded-full border px-4 py-2 text-[13px] transition",
                ws.id === activeWorkspace.id
                  ? "border-gold/40 bg-gold/15 text-gold-light"
                  : "border-white/10 bg-white/[0.03] text-text-secondary hover:text-text"
              )}
            >
              {ws.name}{" "}
              <span className="ml-1 text-[11px] opacity-65">({ws.type})</span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex -space-x-2.5">
            {members.map((m) => (
              <div
                key={m.id}
                title={`${m.name} (${m.role})`}
                style={{ backgroundColor: m.accent }}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#161718] text-[11px] font-semibold text-[#111214]"
              >
                {m.initials}
              </div>
            ))}
          </div>
          <span className="text-[12.5px] text-text-secondary tabular-nums">
            {members.length} {members.length === 1 ? "member" : "members"}
          </span>
        </div>
      </GlassCard>

      {/* Shared Projects + Assigned Tasks + Activity Feed */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <GlassCard variant="flat" className="p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-[19px] text-text">
                Shared Projects
              </h2>
              <Users className="h-4 w-4 text-gold-light" />
            </div>
            <div className="space-y-3">
              {teamProjects.map((p) => (
                <div
                  key={p.id}
                  className="glass-pill rounded-[20px] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[14.5px] font-medium text-text">
                      {p.title}
                    </span>
                    <span className="text-[12px] text-gold-light tabular-nums">
                      {p.progress}%
                    </span>
                  </div>
                  <p className="mt-1 text-[12.5px] text-text-secondary">
                    {p.description}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="p-6">
            <h2 className="mb-4 font-display text-[19px] text-text">
              Assigned Team Tasks
            </h2>
            <div className="space-y-2.5">
              {teamTasks.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  className="glass-pill flex items-center justify-between gap-3 rounded-[18px] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[11px] font-medium text-text">
                      {t.assigneeInitials ?? "KS"}
                    </span>
                    <div>
                      <p className="text-[13.5px] text-text">{t.title}</p>
                      <p className="text-[11px] text-text-secondary tabular-nums">
                        Due {t.dueDate}
                      </p>
                    </div>
                  </div>
                  <PriorityPill priority={t.priority} compact />
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Activity Feed */}
        <GlassCard className="p-6 lg:col-span-5">
          <h2 className="mb-4 font-display text-[19px] text-text">
            Workspace Activity
          </h2>
          <div className="space-y-3">
            {teamActivity.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-3 rounded-[18px] border border-white/[0.06] bg-white/[0.025] p-3.5 text-[13px]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold/20 text-[11px] font-semibold text-gold-light">
                  {item.actorInitials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-text/90">
                    <span className="font-medium">{item.actorName}</span>{" "}
                    <span className="text-text-secondary">{item.action}</span>{" "}
                    <span className="text-gold-light">{item.target}</span>
                  </p>
                  <p className="mt-1 text-[11px] text-text-tertiary">
                    {item.timeAgo}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <Modal
        open={wsModalOpen}
        onClose={() => setWsModalOpen(false)}
        title="Create Team Workspace"
        subtitle="Keep shared projects separate from your personal studio."
      >
        <form onSubmit={handleCreateWs} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Workspace Name
            </label>
            <GlassInput
              required
              placeholder="e.g., Solstice Product Team"
              value={wsName}
              onChange={(e) => setWsName(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" onClick={() => setWsModalOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">Create Workspace</SteelButton>
          </div>
        </form>
      </Modal>

      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Invite Collaborator"
      >
        <form onSubmit={handleInvite} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Full Name
            </label>
            <GlassInput
              required
              placeholder="e.g., Hannah Abbott"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Role
            </label>
            <GlassSelect
              value={memberRole}
              onChange={(e) =>
                setMemberRole(e.target.value as WorkspaceMember["role"])
              }
            >
              <option value="Editor">Editor</option>
              <option value="Member">Member</option>
              <option value="Owner">Owner</option>
            </GlassSelect>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <GlassButton type="button" onClick={() => setInviteOpen(false)}>
              Cancel
            </GlassButton>
            <SteelButton type="submit">Send Invite</SteelButton>
          </div>
        </form>
      </Modal>
    </div>
  );
}

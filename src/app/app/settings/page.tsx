"use client";

import React, { useState } from "react";
import { Check, Download, RotateCcw } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassSelect,
  SteelButton,
} from "@/components/ui/primitives";

export default function SettingsPage() {
  const {
    profile,
    updateProfile,
    workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    exportAllData,
    resetDemoData,
  } = useMoment();

  const [fullName, setFullName] = useState(profile.fullName);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [timezone, setTimezone] = useState(profile.timezone);
  const [atmosphere, setAtmosphere] = useState<"obsidian" | "warm-amber">("obsidian");
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = fullName.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : fullName.slice(0, 2).toUpperCase();
    updateProfile({ fullName, roleTitle, timezone, initials });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pt-2">
      <div>
        <p className="text-[13px] text-text-secondary">
          Preferences, workspace &amp; data portability
        </p>
        <h1 className="mt-1 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[42px]">
          Settings
        </h1>
      </div>

      {/* Profile Section */}
      <GlassCard className="p-6 sm:p-7">
        <h2 className="font-display text-[19px] text-text">Profile</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          How your name and initials appear across timelines and team workspaces.
        </p>

        <form onSubmit={handleSave} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Full Name
              </label>
              <GlassInput
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-[12px] text-text-secondary">
                Role Title
              </label>
              <GlassInput
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
              />
            </div>
          </div>

          <div className="sm:w-1/2">
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Timezone
            </label>
            <GlassSelect
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            >
              <option value="America/New_York">America/New_York (EST)</option>
              <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
              <option value="Europe/London">Europe/London (GMT)</option>
              <option value="Asia/Tokyo">Asia/Tokyo (JST)</option>
            </GlassSelect>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <SteelButton type="submit">Save Profile</SteelButton>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-[13px] text-priority-important">
                <Check className="h-4 w-4" /> Saved
              </span>
            )}
          </div>
        </form>
      </GlassCard>

      {/* Theme / Ambient Surface Switch */}
      <GlassCard variant="flat" className="p-6 sm:p-7">
        <h2 className="font-display text-[19px] text-text">Surface Atmosphere</h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Choose your dark glass lighting profile.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setAtmosphere("obsidian")}
            className={cn(
              "rounded-[20px] border p-4 text-left transition",
              atmosphere === "obsidian"
                ? "border-gold/45 bg-gold/10"
                : "border-white/[0.07] bg-surface-2/60"
            )}
          >
            <p className="text-[14px] font-medium text-text">Obsidian &amp; Gold</p>
            <p className="mt-1 text-[12px] text-text-secondary">
              Signature #0B0B0C backdrop with restrained amber light.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setAtmosphere("warm-amber")}
            className={cn(
              "rounded-[20px] border p-4 text-left transition",
              atmosphere === "warm-amber"
                ? "border-gold/45 bg-gold/10"
                : "border-white/[0.07] bg-surface-2/60"
            )}
          >
            <p className="text-[14px] font-medium text-text">Deep Studio Charcoal</p>
            <p className="mt-1 text-[12px] text-text-secondary">
              Muted warm charcoal surfaces for late-evening focus.
            </p>
          </button>
        </div>
      </GlassCard>

      {/* Workspace Management & Data Export */}
      <GlassCard className="p-6 sm:p-7">
        <h2 className="font-display text-[19px] text-text">
          Workspace &amp; Data Export
        </h2>
        <p className="mt-0.5 text-[13px] text-text-secondary">
          Switch active spaces, export your full JSON archive, or reset local demo data.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          {workspaces.map((ws) => (
            <button
              key={ws.id}
              type="button"
              onClick={() => setActiveWorkspaceId(ws.id)}
              className={cn(
                "rounded-full border px-4 py-2 text-[13px] transition",
                ws.id === activeWorkspace.id
                  ? "border-gold/45 bg-gold/15 text-gold-light"
                  : "border-white/10 bg-white/[0.03] text-text-secondary"
              )}
            >
              {ws.name}
            </button>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-5">
          <SteelButton type="button" onClick={exportAllData}>
            <Download className="h-4 w-4" /> Export All Data (JSON)
          </SteelButton>
          <GlassButton type="button" onClick={resetDemoData}>
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
}

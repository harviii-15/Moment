"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  Calendar,
  Check,
  CheckSquare,
  ChevronDown,
  Compass,
  Flame,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  NotebookPen,
  Search,
  Settings,
  Sparkles,
  Target,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMoment } from "@/context/MomentContext";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import {
  GlassButton,
  GlassInput,
  GlassSelect,
  IconTile,
  MomentLogo,
  NavTab,
  SteelButton,
} from "@/components/ui/primitives";
import { Dropdown, Modal } from "@/components/ui/overlay";
import type { WorkspaceMember } from "@/types/moment";

const PRIMARY_TABS = [
  { href: "/app", label: "Overview" },
  { href: "/app/calendar", label: "Planner" },
  { href: "/app/projects", label: "Projects" },
  { href: "/app/goals", label: "Goals" },
];

const MORE_ITEMS = [
  { href: "/app/tasks", label: "Tasks", desc: "List & Kanban board", icon: CheckSquare },
  { href: "/app/habits", label: "Habits", desc: "Streaks & monthly grid", icon: Sparkles },
  { href: "/app/calendar", label: "Calendar", desc: "Day, week & month views", icon: Calendar },
  { href: "/app/focus", label: "Focus Room", desc: "Distraction-free timer", icon: Flame },
  { href: "/app/insights", label: "Insights", desc: "Focus stability & heatmaps", icon: BarChart3 },
  { href: "/app/notes", label: "Notes", desc: "Quiet two-pane notebook", icon: NotebookPen },
  { href: "/app/teams", label: "Team Workspaces", desc: "Shared projects & feed", icon: Users },
  { href: "/app/settings", label: "Settings", desc: "Profile, export & theme", icon: Settings },
];

export function AppTopNav({ previewMode = false }: { previewMode?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    profile,
    workspaces,
    activeWorkspace,
    setActiveWorkspaceId,
    notifications,
    markAllNotificationsRead,
    searchQuery,
    setSearchQuery,
    tasks,
    projects,
    notes,
    inviteMember,
  } = useMoment();

  const [moreOpen, setMoreOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<WorkspaceMember["role"]>("Editor");

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; kind: string; href: string }[] = [];
    tasks.forEach((t) => {
      if (t.title.toLowerCase().includes(q)) {
        results.push({ label: t.title, kind: "Task", href: "/app/tasks" });
      }
    });
    projects.forEach((p) => {
      if (p.title.toLowerCase().includes(q)) {
        results.push({ label: p.title, kind: "Project", href: "/app/projects" });
      }
    });
    notes.forEach((n) => {
      if (n.title.toLowerCase().includes(q)) {
        results.push({ label: n.title, kind: "Note", href: "/app/notes" });
      }
    });
    return results.slice(0, 6);
  }, [searchQuery, tasks, projects, notes]);

  const handleSignOut = async () => {
    document.cookie = "moment_demo=; path=/; max-age=0";
    document.cookie = "moment_local_session=; path=/; max-age=0";
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteName.trim()) return;
    inviteMember(inviteName, inviteRole);
    setInviteName("");
    setInviteOpen(false);
  };

  return (
    <>
      <header className="relative z-30 flex items-center justify-between gap-4 pb-6 pt-1">
        {/* Left: Monogram + Primary Text Tabs */}
        <div className="flex items-center gap-7 lg:gap-10">
          <Link
            href={previewMode ? "/app?demo=1" : "/app"}
            className="flex items-center transition hover:opacity-90"
            aria-label="MOMENT Overview"
          >
            <MomentLogo size={30} />
          </Link>

          <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
            {PRIMARY_TABS.map((tab) => {
              const active =
                tab.href === "/app"
                  ? pathname === "/app"
                  : pathname.startsWith(tab.href);
              return (
                <NavTab
                  key={tab.href}
                  href={previewMode ? "#" : tab.href}
                  label={tab.label}
                  active={previewMode ? tab.href === "/app" : active}
                  layoutId={previewMode ? "preview-nav-underline" : "app-nav-underline"}
                />
              );
            })}

            {!previewMode && (
              <Dropdown
                open={moreOpen}
                onClose={() => setMoreOpen(false)}
                align="left"
                trigger={
                  <button
                    type="button"
                    onClick={() => setMoreOpen((v) => !v)}
                    className={cn(
                      "inline-flex items-center gap-1 px-1 py-2 text-[14px] transition-colors",
                      MORE_ITEMS.some(
                        (m) => m.href !== "/app/calendar" && pathname.startsWith(m.href)
                      )
                        ? "text-text"
                        : "text-text-secondary hover:text-text/85"
                    )}
                  >
                    More
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        moreOpen && "rotate-180"
                      )}
                    />
                  </button>
                }
                className="w-[270px]"
              >
                <div className="space-y-0.5">
                  {MORE_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreOpen(false)}
                        className={cn(
                          "flex items-center gap-3 rounded-[14px] px-3 py-2 text-left transition",
                          active
                            ? "bg-white/[0.08] text-text"
                            : "text-text/80 hover:bg-white/[0.05] hover:text-text"
                        )}
                      >
                        <Icon className="h-4 w-4 text-gold-light/85" />
                        <div>
                          <p className="text-[13px] font-medium leading-tight">
                            {item.label}
                          </p>
                          <p className="text-[11px] text-text-secondary">
                            {item.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </Dropdown>
            )}
          </nav>
        </div>

        {/* Right: Search, Add Member, Notifications, Profile Pill */}
        <div className="flex items-center gap-2.5">
          {/* Expandable Search */}
          {!previewMode && (
            <div className="relative hidden sm:flex items-center">
              <AnimatePresence initial={false}>
                {searchOpen && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 220, opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mr-2 overflow-hidden"
                  >
                    <GlassInput
                      autoFocus
                      placeholder="Search tasks, projects..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="h-9 rounded-[12px] py-1.5 text-[13px]"
                    />
                  </motion.div>
                )}
              </AnimatePresence>
              <IconTile
                onClick={() => {
                  setSearchOpen((v) => !v);
                  if (searchOpen) setSearchQuery("");
                }}
                ariaLabel="Toggle search"
              >
                {searchOpen ? (
                  <X className="h-4 w-4" />
                ) : (
                  <Search className="h-4 w-4" />
                )}
              </IconTile>

              {searchOpen && searchResults.length > 0 && (
                <div className="glass-card absolute right-0 top-12 z-50 w-72 rounded-[18px] p-2">
                  {searchResults.map((r, i) => (
                    <Link
                      key={`${r.href}-${i}`}
                      href={r.href}
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="flex items-center justify-between rounded-[12px] px-3 py-2 text-[13px] text-text/90 hover:bg-white/[0.06]"
                    >
                      <span className="truncate">{r.label}</span>
                      <span className="ml-2 shrink-0 text-[11px] text-gold-light">
                        {r.kind}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Add Member Tile */}
          <IconTile
            onClick={() => !previewMode && setInviteOpen(true)}
            ariaLabel="Add workspace member"
            title="Invite collaborator"
          >
            <UserPlus className="h-4 w-4" />
          </IconTile>

          {/* Notification Bell Tile */}
          <Dropdown
            open={notifOpen}
            onClose={() => setNotifOpen(false)}
            trigger={
              <div className="relative">
                <IconTile
                  onClick={() => !previewMode && setNotifOpen((v) => !v)}
                  ariaLabel="Notifications"
                >
                  <Bell className="h-4 w-4 fill-current text-text/90" />
                </IconTile>
                {unreadCount > 0 && (
                  <span className="pointer-events-none absolute right-2 top-2 h-2 w-2 rounded-full bg-gold-light shadow-[0_0_8px_rgba(255,201,92,0.9)]" />
                )}
              </div>
            }
            className="w-80 p-3"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-[13px] font-medium text-text">
                Notifications
              </span>
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-[11px] text-gold-light hover:underline"
              >
                Mark all read
              </button>
            </div>
            <div className="space-y-1.5">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={cn(
                    "rounded-[14px] px-3 py-2.5 text-[12px]",
                    n.read ? "bg-transparent text-text-secondary" : "bg-white/[0.05] text-text"
                  )}
                >
                  <p className="font-medium">{n.title}</p>
                  <p className="mt-0.5 text-[11px] text-text-secondary">{n.detail}</p>
                  <p className="mt-1 text-[10px] text-text-tertiary">{n.time}</p>
                </div>
              ))}
            </div>
          </Dropdown>

          {/* Profile Pill */}
          <Dropdown
            open={profileOpen}
            onClose={() => setProfileOpen(false)}
            trigger={
              <button
                type="button"
                onClick={() => !previewMode && setProfileOpen((v) => !v)}
                className="glass-pill flex h-10 items-center gap-2.5 rounded-full pl-1.5 pr-3.5 text-[13px] text-text transition hover:border-white/20"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#F0BA5A] to-[#8C5710] text-[11px] font-semibold text-[#111214]">
                  {profile.initials}
                </span>
                <span className="hidden sm:inline font-normal text-text/90">
                  {profile.fullName}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-text-secondary" />
              </button>
            }
            className="w-64 p-2"
          >
            <div className="border-b border-white/[0.06] px-3 py-2">
              <p className="text-[13px] font-medium text-text">{profile.fullName}</p>
              <p className="text-[11px] text-text-secondary">{profile.email}</p>
            </div>

            <div className="my-1.5 px-2">
              <p className="px-1 pb-1 text-[10px] uppercase tracking-wider text-text-tertiary">
                Workspace
              </p>
              {workspaces.map((ws) => (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => {
                    setActiveWorkspaceId(ws.id);
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-[10px] px-2 py-1.5 text-left text-[12.5px] text-text/90 hover:bg-white/[0.06]"
                >
                  <span>{ws.name}</span>
                  {ws.id === activeWorkspace.id && (
                    <Check className="h-3.5 w-3.5 text-gold-light" />
                  )}
                </button>
              ))}
            </div>

            <div className="border-t border-white/[0.06] pt-1.5">
              <Link
                href="/app/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] text-text/85 hover:bg-white/[0.06]"
              >
                <Settings className="h-3.5 w-3.5 text-text-secondary" />
                Settings &amp; Profile
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-left text-[13px] text-priority-high hover:bg-white/[0.06]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </Dropdown>

          {/* Mobile menu toggle */}
          {!previewMode && (
            <IconTile
              onClick={() => setMobileMenuOpen(true)}
              ariaLabel="Open navigation menu"
              className="md:hidden"
            >
              <Menu className="h-4 w-4" />
            </IconTile>
          )}
        </div>
      </header>

      {/* Mobile Bottom Tab Bar */}
      {!previewMode && (
        <nav
          aria-label="Mobile navigation"
          className="fixed inset-x-3 bottom-3 z-40 flex items-center justify-around rounded-full border border-white/10 bg-[#141517]/90 px-2 py-2 shadow-2xl backdrop-blur-xl md:hidden"
        >
          {[
            { href: "/app", label: "Overview", icon: LayoutDashboard },
            { href: "/app/tasks", label: "Tasks", icon: CheckSquare },
            { href: "/app/focus", label: "Focus", icon: Flame },
            { href: "/app/calendar", label: "Planner", icon: Compass },
            { href: "/app/projects", label: "Projects", icon: FolderKanban },
          ].map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/app"
                ? pathname === "/app"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-full px-3 py-1 text-[10px] transition",
                  active ? "text-gold-light" : "text-text-secondary"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* Mobile Fullscreen Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#0B0B0C]/95 p-6 backdrop-blur-2xl md:hidden"
          >
            <div className="mb-8 flex items-center justify-between">
              <MomentLogo showWordmark />
              <IconTile onClick={() => setMobileMenuOpen(false)} ariaLabel="Close menu">
                <X className="h-4 w-4" />
              </IconTile>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { href: "/app", label: "Overview", icon: LayoutDashboard },
                { href: "/app/tasks", label: "Tasks", icon: CheckSquare },
                { href: "/app/projects", label: "Projects", icon: FolderKanban },
                { href: "/app/habits", label: "Habits", icon: Sparkles },
                { href: "/app/goals", label: "Goals", icon: Target },
                { href: "/app/calendar", label: "Calendar", icon: Calendar },
                { href: "/app/focus", label: "Focus Room", icon: Flame },
                { href: "/app/insights", label: "Insights", icon: BarChart3 },
                { href: "/app/notes", label: "Notes", icon: NotebookPen },
                { href: "/app/teams", label: "Teams", icon: Users },
                { href: "/app/settings", label: "Settings", icon: Settings },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="glass-card flex items-center gap-3 rounded-[20px] p-4 text-[14px] text-text"
                  >
                    <Icon className="h-4 w-4 text-gold-light" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Invite Member Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title="Add Member to Workspace"
        subtitle={`Collaborate inside ${activeWorkspace.name}`}
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Member Name
            </label>
            <GlassInput
              required
              placeholder="e.g., Clara Lindqvist"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] text-text-secondary">
              Workspace Role
            </label>
            <GlassSelect
              value={inviteRole}
              onChange={(e) =>
                setInviteRole(e.target.value as WorkspaceMember["role"])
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
            <SteelButton type="submit">Add to Workspace</SteelButton>
          </div>
        </form>
      </Modal>
    </>
  );
}

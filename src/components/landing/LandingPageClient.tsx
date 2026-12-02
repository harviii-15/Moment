"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Check,
  Clock,
  Flame,
  Menu,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { MomentProvider } from "@/context/MomentContext";
import { PRICING_PLANS } from "@/config/pricing";
import { DEMO_MEMBERS, DEMO_TEAM_ACTIVITY } from "@/lib/mock-data";
import { cn, formatTimerClock } from "@/lib/utils";
import { AppTopNav } from "@/components/dashboard/AppTopNav";
import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { FocusStabilityWidget } from "@/components/dashboard/FocusStabilityWidget";
import { AttentionArtwork } from "@/components/dashboard/AttentionArtwork";
import {
  CountUpNumber,
  GlassButton,
  GlassCard,
  GlowOrb,
  IconTile,
  MomentLogo,
  PriorityPill,
  SteelButton,
} from "@/components/ui/primitives";
import {
  FAQItem,
  MarqueeChip,
  PricingCard,
  SectionHeading,
} from "./LandingPrimitives";
import { FeaturePreview, type FeatureKey } from "./FeaturePreview";

const NAV_LINKS = [
  { id: "features", label: "Features" },
  { id: "focus", label: "Focus" },
  { id: "insights", label: "Insights" },
  { id: "teams", label: "Teams" },
  { id: "pricing", label: "Pricing" },
  { id: "faq", label: "FAQ" },
];

const FEATURE_CHAPTERS: {
  key: FeatureKey;
  step: string;
  title: string;
  desc: string;
}[] = [
  {
    key: "timeline",
    step: "01",
    title: "Daily Timeline",
    desc: "Shape your hours with tactile glass pills. Drag blocks to reschedule, resize focus windows, and see your day unfold without overlaps.",
  },
  {
    key: "kanban",
    step: "02",
    title: "Tasks Kanban",
    desc: "Move commitments cleanly from To Do to In Progress and Done, with clear priority dots and calm capsule cards.",
  },
  {
    key: "habits",
    step: "03",
    title: "Habit Calendar",
    desc: "Build quiet daily rituals with monthly gold completion grids and honest streak tracking.",
  },
  {
    key: "goals",
    step: "04",
    title: "Goals & Milestones",
    desc: "Break long-horizon ambitions into measurable steps with live progress arcs that update as you ship.",
  },
];

const FAQS = [
  {
    q: "How does MOMENT handle my privacy and personal data?",
    a: "Your tasks, notes, and focus logs stay private to your account and any team workspaces you explicitly join. MOMENT contains no AI features of any kind and never feeds or trains models on your data.",
  },
  {
    q: "Can I export everything I create in MOMENT?",
    a: "Yes. At any time from Settings, you can download a complete JSON archive of your tasks, projects, timeline events, habits, goals, focus sessions, and notes with one click.",
  },
  {
    q: "Is MOMENT built for individuals or teams?",
    a: "MOMENT is designed personal-first so your daily workspace stays quiet and focused. Team Workspaces are completely optional—switch into a shared space only when collaborating on a project.",
  },
  {
    q: "Does the app work offline or without configuring a database?",
    a: "Yes. Every core workflow runs cleanly with local persistence and deterministic calculations out of the box, and syncs seamlessly to Postgres via Supabase when connected.",
  },
  {
    q: "How are Focus Stability and Attention Quality calculated?",
    a: "Every metric uses transparent, plain formulas computed directly from your own focus session completions, pause counts, interruptions, and adherence to scheduled blocks.",
  },
  {
    q: "How do billing and cancellations work?",
    a: "You can start on Free with no card required, upgrade to Pro or Team monthly or yearly, and cancel or switch plans anytime without losing access to your existing records.",
  },
];

const HEATMAP_VALUES = [
  [1, 3, 2, 4, 3, 2, 1],
  [2, 4, 3, 4, 2, 1, 2],
  [3, 3, 4, 2, 4, 3, 1],
  [2, 4, 4, 3, 4, 2, 3],
];

export function LandingPageClient({ isSignedIn }: { isSignedIn: boolean }) {
  const shouldReduce = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [activeNav, setActiveNav] = useState("features");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeFeature, setActiveFeature] = useState<FeatureKey>("timeline");
  const [yearlyBilling, setYearlyBilling] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Interactive 25-minute Focus Section timer
  const [demoTimerSec, setDemoTimerSec] = useState(25 * 60);
  const [demoRunning, setDemoRunning] = useState(false);

  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const previewY = useTransform(scrollYProgress, [0, 1], [0, shouldReduce ? 0 : 48]);
  const previewTilt = useTransform(
    scrollYProgress,
    [0, 0.7],
    [shouldReduce ? 0 : 4, 0]
  );

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!demoRunning) return;
    const id = window.setInterval(() => {
      setDemoTimerSec((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [demoRunning]);

  const scrollToSection = (id: string) => {
    setActiveNav(id);
    setMobileMenu(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: shouldReduce ? "auto" : "smooth" });
    }
  };

  return (
    <div className="relative min-h-screen overflow-x-clip bg-bg text-text">
      {/* Top-center cinematic light beam & subtle grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-vignette-top"
      />
      <div
        aria-hidden="true"
        className="grain-overlay pointer-events-none fixed inset-0 opacity-60"
      />

      {/* Sticky Navigation */}
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-300",
          scrolled
            ? "border-b border-white/[0.07] bg-[#0B0B0C]/80 py-3.5 backdrop-blur-xl"
            : "bg-transparent py-5"
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="MOMENT Home">
            <MomentLogo showWordmark size={28} />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Landing">
            {NAV_LINKS.map((link) => {
              const active = activeNav === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className={cn(
                    "relative py-1.5 text-[13.5px] transition-colors",
                    active ? "text-text" : "text-text-secondary hover:text-text"
                  )}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="landing-nav-line"
                      className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-gold-light to-transparent"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            {isSignedIn ? (
              <Link href="/app">
                <SteelButton className="px-5 py-2">
                  Open MOMENT <ArrowRight className="h-3.5 w-3.5" />
                </SteelButton>
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-[13.5px] text-text-secondary transition hover:text-text"
                >
                  Log in
                </Link>
                <Link href="/signup">
                  <SteelButton className="px-5 py-2">Sign up</SteelButton>
                </Link>
              </>
            )}
          </div>

          <IconTile
            onClick={() => setMobileMenu(true)}
            ariaLabel="Open navigation menu"
            className="lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </IconTile>
        </div>
      </header>

      {/* Mobile Full-screen Glass Menu */}
      <AnimatePresence>
        {mobileMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[#0B0B0C]/95 p-6 backdrop-blur-2xl lg:hidden"
          >
            <div className="flex items-center justify-between">
              <MomentLogo showWordmark />
              <IconTile onClick={() => setMobileMenu(false)} ariaLabel="Close menu">
                <X className="h-4 w-4" />
              </IconTile>
            </div>
            <div className="space-y-4">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => scrollToSection(link.id)}
                  className="block w-full border-b border-white/[0.06] py-3 text-left font-display text-[26px] font-light text-text"
                >
                  {link.label}
                </button>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              {isSignedIn ? (
                <Link href="/app">
                  <SteelButton className="w-full py-3">Open MOMENT</SteelButton>
                </Link>
              ) : (
                <>
                  <Link href="/signup">
                    <SteelButton className="w-full py-3">Sign up</SteelButton>
                  </Link>
                  <Link href="/login">
                    <GlassButton className="w-full py-3">Log in</GlassButton>
                  </Link>
                  <Link href="/app?demo=1">
                    <GlassButton className="w-full py-3">Try the demo</GlassButton>
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO */}
      <section
        ref={heroRef}
        className="relative mx-auto max-w-7xl px-5 pb-16 pt-28 sm:px-8 sm:pt-36 lg:pb-24"
      >
        <div className="mx-auto max-w-3xl text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="text-[13px] tracking-wide text-text-secondary"
          >
            A calmer way to get things done
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06 }}
            className="mt-4 font-display text-[44px] font-light leading-[1.04] tracking-[-0.035em] text-text sm:text-[64px] lg:text-[76px]"
          >
            Make every{" "}
            <span className="font-serif italic text-gold-light">moment</span>{" "}
            count.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12 }}
            className="mx-auto mt-5 max-w-xl text-[15.5px] leading-relaxed text-text-secondary sm:text-[17px]"
          >
            A quiet, tactile workspace uniting your daily timeline, tasks,
            projects, habits, goals, and deep focus hours—measured purely from
            your own rhythm.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5"
          >
            <Link href={isSignedIn ? "/app" : "/signup"}>
              <SteelButton className="px-6 py-3 text-[14px]">
                {isSignedIn ? "Open MOMENT" : "Start for free"}
              </SteelButton>
            </Link>
            <Link href="/app?demo=1">
              <GlassButton className="px-6 py-3 text-[14px]">
                <Play className="h-3.5 w-3.5 fill-current text-gold-light" />
                Try the demo
              </GlassButton>
            </Link>
          </motion.div>
        </div>

        {/* Live Floating Dashboard Preview */}
        <div className="relative mt-14 sm:mt-18">
          <GlowOrb
            size="hero"
            className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-16 opacity-35"
          />

          {/* Drifting floating chips */}
          <motion.div
            animate={shouldReduce ? undefined : { y: [-6, 6, -6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-2 top-12 z-20 hidden lg:block"
          >
            <MarqueeChip
              icon={<Clock className="h-3.5 w-3.5" />}
              label="1h 25m deep work"
            />
          </motion.div>

          <motion.div
            animate={shouldReduce ? undefined : { y: [6, -6, 6] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-2 top-20 z-20 hidden lg:block"
          >
            <MarqueeChip
              icon={<Flame className="h-3.5 w-3.5" />}
              label="7-day streak"
            />
          </motion.div>

          <motion.div
            animate={shouldReduce ? undefined : { y: [-5, 5, -5] }}
            transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-8 right-10 z-20 hidden lg:block"
          >
            <MarqueeChip
              icon={<Sparkles className="h-3.5 w-3.5" />}
              label="Peak: 11 am"
            />
          </motion.div>

          <motion.div
            style={{
              y: previewY,
              rotateX: previewTilt,
              transformPerspective: 1400,
            }}
            className="glass-card relative z-10 overflow-hidden rounded-[32px] border border-white/[0.11] bg-[#0E0F11]/95 p-4 shadow-[0_50px_120px_-30px_rgba(0,0,0,0.95)] sm:p-7"
          >
            <MomentProvider previewMode>
              <AppTopNav previewMode />
              <DashboardOverview previewMode />
            </MomentProvider>
          </motion.div>
        </div>
      </section>

      {/* 2. TRUST STRIP */}
      <section className="border-y border-white/[0.06] bg-surface-1/40 py-5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 text-[12.5px] tracking-wide text-text-secondary sm:px-8">
          <p className="text-text/80">
            Tasks · Projects · Habits · Goals · Calendar · Focus · Notes · Teams
          </p>
          <p className="text-text-tertiary">
            Zero AI noise · Deterministic formulas · Export anytime
          </p>
        </div>
      </section>

      {/* 3. FEATURE STORY (STICKY SCROLL) */}
      <section
        id="features"
        className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32"
      >
        <MomentProvider previewMode>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Sticky Left Column */}
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-28">
                <SectionHeading
                  eyebrow="One calm system"
                  title="Built for how a real day actually unfolds."
                  accentWord="real"
                  subtitle="Every module shares the same glass tactile language—switch between timeline, tasks, habits, and goals without cognitive friction."
                />

                <div className="mt-8 flex snap-x gap-3 overflow-x-auto pb-2 lg:block lg:space-y-3 lg:overflow-visible">
                  {FEATURE_CHAPTERS.map((ch) => {
                    const isActive = activeFeature === ch.key;
                    return (
                      <button
                        key={ch.key}
                        type="button"
                        onClick={() => setActiveFeature(ch.key)}
                        className={cn(
                          "min-w-[230px] snap-start rounded-[22px] border p-4 text-left transition-all lg:w-full",
                          isActive
                            ? "glass-card border-gold/30"
                            : "border-white/[0.05] bg-transparent opacity-65 hover:opacity-100"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-medium text-gold-light tabular-nums">
                            {ch.step}
                          </span>
                          <h3 className="font-display text-[17px] font-normal text-text">
                            {ch.title}
                          </h3>
                        </div>
                        <p className="mt-1.5 text-[13px] leading-relaxed text-text-secondary">
                          {ch.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Interactive Live Component Preview */}
            <div className="lg:col-span-7 lg:pt-6">
              <FeaturePreview active={activeFeature} />
            </div>
          </div>
        </MomentProvider>
      </section>

      {/* 4. FOCUS SECTION (FULL-BLEED, IMMERSIVE) */}
      <section
        id="focus"
        className="relative overflow-hidden border-y border-white/[0.06] bg-[#080809] py-28 sm:py-36"
      >
        <GlowOrb
          active={demoRunning}
          size="hero"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-40"
        />

        <div className="relative z-10 mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-[13px] uppercase tracking-[0.18em] text-gold-light/85">
            Focus Room
          </p>
          <h2 className="mt-3 font-display text-[36px] font-light tracking-[-0.03em] text-text sm:text-[52px]">
            Deep work,{" "}
            <span className="font-serif italic text-gold-light">made visible.</span>
          </h2>

          <div className="mt-10 font-display text-[82px] font-light leading-none tracking-[-0.04em] text-text tabular-nums sm:text-[120px]">
            {formatTimerClock(demoTimerSec)}
          </div>

          <p className="mt-4 text-[14px] text-text-secondary">
            Try a 25-minute focus sprint right here—no sign-up required.
          </p>

          <div className="mt-8 flex items-center justify-center gap-3">
            <SteelButton
              type="button"
              onClick={() => setDemoRunning((r) => !r)}
              className="px-7 py-3 text-[14px]"
            >
              {demoRunning ? (
                <>
                  <Pause className="h-4 w-4 fill-current" /> Pause Timer
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" /> Start 25m Sprint
                </>
              )}
            </SteelButton>
            <GlassButton
              type="button"
              onClick={() => {
                setDemoRunning(false);
                setDemoTimerSec(25 * 60);
              }}
              aria-label="Reset focus demo timer"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </GlassButton>
          </div>
        </div>
      </section>

      {/* 5. INSIGHTS SECTION (ASYMMETRIC BENTO) */}
      <section
        id="insights"
        className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32"
      >
        <SectionHeading
          eyebrow="Plain-math clarity"
          title="Honest metrics from your own focus hours."
          accentWord="Honest"
          subtitle="Track attention quality, hourly stability peaks, and consistency across weeks—computed transparently from your session logs."
        />

        <MomentProvider previewMode>
          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-12">
            {/* Tile 1: Focus Stability (7 cols) */}
            <div className="md:col-span-7">
              <FocusStabilityWidget />
            </div>

            {/* Tile 2: Attention Quality Amber Light-Field (5 cols) */}
            <GlassCard
              variant="amber"
              hover
              className="relative flex min-h-[208px] flex-col justify-between p-6 md:col-span-5"
            >
              <AttentionArtwork />
              <div className="relative z-10 flex items-center justify-between">
                <span className="font-display text-[18px] text-text">
                  Attention Quality
                </span>
                <span className="rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] text-white/85">
                  Deterministic
                </span>
              </div>
              <div className="relative z-10 mt-10 flex items-end justify-between">
                <span className="font-display text-[50px] font-light leading-none text-text tabular-nums">
                  <CountUpNumber value={88} suffix="%" />
                </span>
                <span className="text-[12px] text-white/75">
                  Session completion index
                </span>
              </div>
            </GlassCard>

            {/* Tile 3: Streak Counter (4 cols, flat dark) */}
            <GlassCard
              variant="flat"
              hover
              className="flex flex-col justify-between p-6 md:col-span-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-display text-[18px] text-text">
                  Consistency Streak
                </span>
                <IconTile size="sm">
                  <Flame className="h-4 w-4 text-gold-light" />
                </IconTile>
              </div>
              <div className="mt-8">
                <p className="font-display text-[50px] font-light leading-none text-text tabular-nums">
                  <CountUpNumber value={7} />{" "}
                  <span className="text-[22px] text-text-secondary">days</span>
                </p>
                <p className="mt-2 text-[12.5px] text-text-secondary">
                  Longest streak: 18 consecutive days
                </p>
              </div>
            </GlassCard>

            {/* Tile 4: Weekly Activity Heatmap (8 cols, glass) */}
            <GlassCard hover className="p-6 md:col-span-8">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-[18px] text-text">
                    Monthly Focus Heatmap
                  </h3>
                  <p className="text-[12px] text-text-secondary">
                    Intensity of uninterrupted deep blocks across four weeks
                  </p>
                </div>
                <BarChart3 className="h-4 w-4 text-gold-light" />
              </div>
              <div className="grid grid-cols-7 gap-2.5">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                  <span
                    key={d}
                    className="text-center text-[11px] text-text-tertiary"
                  >
                    {d}
                  </span>
                ))}
                {HEATMAP_VALUES.flat().map((level, i) => (
                  <div
                    key={i}
                    className={cn(
                      "h-7 rounded-[10px] border border-white/[0.05]",
                      level === 1 && "bg-white/[0.04]",
                      level === 2 && "bg-gold/20",
                      level === 3 && "bg-gold/45",
                      level === 4 && "bg-gold-light/85 shadow-[0_0_12px_rgba(232,169,58,0.35)]"
                    )}
                  />
                ))}
              </div>
            </GlassCard>
          </div>
        </MomentProvider>
      </section>

      {/* 6. TEAMS SECTION */}
      <section
        id="teams"
        className="border-y border-white/[0.06] bg-surface-1/35 py-24 lg:py-28"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow="Personal first, teams optional"
              title="Shared clarity when you choose to collaborate."
              accentWord="choose"
              subtitle="Keep your personal sanctuary untouched. Spin up a Team Workspace only for shared projects, assigned task pills, and a quiet activity stream."
            />
            <div className="mt-6 flex items-center gap-3">
              <div className="flex -space-x-2.5">
                {DEMO_MEMBERS.map((m) => (
                  <div
                    key={m.id}
                    title={m.name}
                    style={{ backgroundColor: m.accent }}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#0B0B0C] text-[11px] font-semibold text-[#111214]"
                  >
                    {m.initials}
                  </div>
                ))}
              </div>
              <span className="text-[13px] text-text-secondary">
                4 studio collaborators in Northstar Design
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <GlassCard className="p-6 sm:p-7">
              <div className="mb-5 flex items-center justify-between border-b border-white/[0.06] pb-4">
                <div className="flex items-center gap-3">
                  <IconTile size="sm">
                    <Users className="h-4 w-4 text-gold-light" />
                  </IconTile>
                  <div>
                    <p className="text-[14px] font-medium text-text">
                      Atlas Mobile Release
                    </p>
                    <p className="text-[12px] text-text-secondary">
                      64% progress · 3 assigned blocks
                    </p>
                  </div>
                </div>
                <PriorityPill priority="important" compact />
              </div>

              <div className="space-y-2.5">
                {DEMO_TEAM_ACTIVITY.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-3 rounded-[16px] border border-white/[0.06] bg-white/[0.025] px-4 py-3 text-[13px]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.08] text-[11px] font-medium text-text">
                        {act.actorInitials}
                      </span>
                      <p className="truncate text-text/90">
                        <span className="font-medium">{act.actorName}</span>{" "}
                        <span className="text-text-secondary">{act.action}</span>{" "}
                        <span className="text-gold-light">{act.target}</span>
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-text-tertiary">
                      {act.timeAgo}
                    </span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <SectionHeading
          eyebrow="Three quiet rituals"
          title="A daily loop that compounds."
          accentWord="compounds."
          align="center"
        />
        <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              title: "Plan your day",
              desc: "Select five daily goals and arrange time blocks on your Daily Timeline.",
            },
            {
              step: "02",
              title: "Focus",
              desc: "Enter the Focus Room, start the amber orb timer, and protect one block at a time.",
            },
            {
              step: "03",
              title: "Review your week",
              desc: "Inspect Attention Quality, hourly Focus Stability peaks, and habit streaks.",
            },
          ].map((item, idx) => (
            <div key={item.step} className="relative">
              <GlassCard hover className="h-full p-6 sm:p-7">
                <span className="inline-flex rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-medium text-gold-light tabular-nums">
                  Step {item.step}
                </span>
                <h3 className="mt-5 font-display text-[22px] font-light text-text">
                  {item.title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-text-secondary">
                  {item.desc}
                </p>
              </GlassCard>
              {idx < 2 && (
                <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-text-tertiary md:block" />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* 8. PRICING */}
      <section
        id="pricing"
        className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-28"
      >
        <SectionHeading
          eyebrow="Transparent pricing"
          title="Start calm. Scale when you need more."
          accentWord="calm."
          align="center"
        />

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setYearlyBilling(false)}
            className={cn(
              "text-[13.5px] transition",
              !yearlyBilling ? "text-text" : "text-text-secondary"
            )}
          >
            Monthly
          </button>
          <button
            type="button"
            role="switch"
            aria-checked={yearlyBilling}
            aria-label="Toggle yearly billing"
            onClick={() => setYearlyBilling((v) => !v)}
            className="relative flex h-7 w-13 items-center rounded-full border border-white/15 bg-surface-2 p-1"
          >
            <motion.span
              layout
              transition={{ type: "spring", stiffness: 450, damping: 32 }}
              className={cn(
                "h-5 w-5 rounded-full bg-gold-light shadow",
                yearlyBilling ? "ml-5" : "ml-0"
              )}
            />
          </button>
          <button
            type="button"
            onClick={() => setYearlyBilling(true)}
            className={cn(
              "inline-flex items-center gap-1.5 text-[13.5px] transition",
              yearlyBilling ? "text-text" : "text-text-secondary"
            )}
          >
            Yearly
            <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[11px] text-gold-light">
              Save 25%
            </span>
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:items-stretch">
          {PRICING_PLANS.map((plan) => (
            <PricingCard key={plan.id} plan={plan} yearly={yearlyBilling} />
          ))}
        </div>
      </section>

      {/* 9. FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
        <SectionHeading
          eyebrow="Questions & answers"
          title="Clarity before you begin."
          accentWord="Clarity"
          align="center"
        />
        <div className="mt-12 space-y-3">
          {FAQS.map((item, idx) => (
            <FAQItem
              key={item.q}
              question={item.q}
              answer={item.a}
              isOpen={openFaq === idx}
              onToggle={() => setOpenFaq(openFaq === idx ? null : idx)}
            />
          ))}
        </div>
      </section>

      {/* 10. FINAL CTA */}
      <section className="mx-auto max-w-7xl px-5 pb-24 pt-10 sm:px-8">
        <div className="relative overflow-hidden rounded-[34px] border border-white/15 px-6 py-20 text-center sm:px-14 sm:py-24">
          <AttentionArtwork />
          <div className="relative z-10 mx-auto max-w-2xl">
            <h2 className="font-display text-[38px] font-light leading-[1.08] tracking-[-0.03em] text-text sm:text-[54px]">
              Reclaim your{" "}
              <span className="font-serif italic text-gold-light">quietest</span>{" "}
              hours.
            </h2>
            <p className="mt-4 text-[15.5px] text-white/80">
              Start free in seconds or explore the live interactive workspace with
              zero sign-up.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <Link href={isSignedIn ? "/app" : "/signup"}>
                <SteelButton className="px-7 py-3 text-[14px]">
                  {isSignedIn ? "Open MOMENT" : "Start for free"}
                </SteelButton>
              </Link>
              <Link href="/app?demo=1">
                <GlassButton className="px-7 py-3 text-[14px]">
                  <Play className="h-3.5 w-3.5 fill-current text-gold-light" />
                  Try the demo
                </GlassButton>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. FOOTER */}
      <footer className="border-t border-white/[0.07] py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <MomentLogo showWordmark />
            <p className="mt-4 max-w-xs text-[13.5px] leading-relaxed text-text-secondary">
              Make every moment count. A calm personal productivity platform for
              tasks, timelines, focus, and clarity.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-[11.5px] text-text-secondary">
              <span className="h-2 w-2 rounded-full bg-priority-important shadow-[0_0_8px_#4FD6A5]" />
              All systems calm &amp; operational
            </div>
          </div>

          <div>
            <p className="text-[12px] font-medium uppercase tracking-wider text-text-tertiary">
              Product
            </p>
            <ul className="mt-3 space-y-2.5 text-[13.5px] text-text-secondary">
              <li>
                <button type="button" onClick={() => scrollToSection("features")} className="hover:text-text">
                  Features
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection("focus")} className="hover:text-text">
                  Focus Room
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection("insights")} className="hover:text-text">
                  Insights
                </button>
              </li>
              <li>
                <Link href="/app?demo=1" className="hover:text-text">
                  Live Demo
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-medium uppercase tracking-wider text-text-tertiary">
              Workspace
            </p>
            <ul className="mt-3 space-y-2.5 text-[13.5px] text-text-secondary">
              <li>
                <Link href="/app" className="hover:text-text">
                  Overview
                </Link>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection("teams")} className="hover:text-text">
                  Team Workspaces
                </button>
              </li>
              <li>
                <button type="button" onClick={() => scrollToSection("pricing")} className="hover:text-text">
                  Pricing
                </button>
              </li>
              <li>
                <Link href="/login" className="hover:text-text">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-medium uppercase tracking-wider text-text-tertiary">
              Trust
            </p>
            <ul className="mt-3 space-y-2.5 text-[13.5px] text-text-secondary">
              <li>
                <button type="button" onClick={() => scrollToSection("faq")} className="hover:text-text">
                  Privacy Promise
                </button>
              </li>
              <li>
                <Link href="/app/settings" className="hover:text-text">
                  Data Export
                </Link>
              </li>
              <li>
                <Link href="/signup" className="hover:text-text">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-12 flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] px-5 pt-6 text-[12px] text-text-tertiary sm:px-8">
          <span>&copy; {new Date().getFullYear()} MOMENT Studio. All rights reserved.</span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-3.5 w-3.5 text-gold-light" />
            Built without AI tracking
          </span>
        </div>
      </footer>
    </div>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { PriorityLevel } from "@/types/moment";

export function MomentLogo({
  showWordmark = false,
  size = 30,
  className,
}: {
  showWordmark?: boolean;
  size?: number;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="momentGoldA" x1="4" y1="5" x2="18" y2="31" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFF0C4" />
            <stop offset="50%" stopColor="#E8A93A" />
            <stop offset="100%" stopColor="#9A5B0B" />
          </linearGradient>
          <linearGradient id="momentGoldB" x1="18" y1="6" x2="32" y2="31" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFE19C" />
            <stop offset="55%" stopColor="#E8A93A" />
            <stop offset="100%" stopColor="#7C4708" />
          </linearGradient>
        </defs>
        {/* Left pillar + descending left stroke of architectural M */}
        <path
          d="M5.5 29.5V8.5C5.5 7.12 6.62 6 8 6H10.1C11.12 6 12.04 6.58 12.48 7.5L18 18.8V25.2C18 25.85 17.16 26.12 16.78 25.6L11.2 17.8V29.5C11.2 30.33 10.53 31 9.7 31H7C6.17 31 5.5 30.33 5.5 29.5Z"
          fill="url(#momentGoldA)"
        />
        {/* Right pillar + descending right stroke of architectural M */}
        <path
          d="M30.5 29.5V8.5C30.5 7.12 29.38 6 28 6H25.9C24.88 6 23.96 6.58 23.52 7.5L18 18.8V25.2C18 25.85 18.84 26.12 19.22 25.6L24.8 17.8V29.5C24.8 30.33 25.47 31 26.3 31H29C29.83 31 30.5 30.33 30.5 29.5Z"
          fill="url(#momentGoldB)"
        />
        {/* Luminous apex highlight */}
        <circle cx="18" cy="18.6" r="1.65" fill="#FFF6DB" />
      </svg>
      {showWordmark && (
        <span className="font-display text-[17px] font-normal tracking-[0.18em] text-text">
          MOMENT
        </span>
      )}
    </span>
  );
}

export function GlassCard({
  children,
  className,
  variant = "glass",
  hover = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "glass" | "flat" | "amber";
  hover?: boolean;
  onClick?: () => void;
}) {
  const base =
    variant === "flat"
      ? "glass-panel rounded-[26px]"
      : variant === "amber"
      ? "rounded-[28px] border border-white/15 shadow-glass overflow-hidden"
      : "glass-card rounded-[28px]";

  return (
    <div
      onClick={onClick}
      className={cn(
        base,
        hover &&
          "transition-all duration-300 hover:-translate-y-0.5 hover:border-white/15 hover:shadow-glass-hover",
        onClick && "cursor-pointer",
        className
      )}
    >
      {children}
    </div>
  );
}

export function IconTile({
  children,
  className,
  size = "md",
  onClick,
  ariaLabel,
  title,
}: {
  children: React.ReactNode;
  className?: string;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
  ariaLabel?: string;
  title?: string;
}) {
  const sizes = {
    sm: "h-8 w-8 rounded-[10px]",
    md: "h-10 w-10 rounded-[14px]",
    lg: "h-12 w-12 rounded-[16px]",
  };

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={ariaLabel}
        title={title}
        className={cn(
          "icon-tile inline-flex items-center justify-center text-text/90 transition-all hover:border-white/20 hover:text-text active:scale-95",
          sizes[size],
          className
        )}
      >
        {children}
      </button>
    );
  }

  return (
    <div
      title={title}
      className={cn(
        "icon-tile inline-flex items-center justify-center text-text/90",
        sizes[size],
        className
      )}
    >
      {children}
    </div>
  );
}

const PRIORITY_META: Record<
  PriorityLevel,
  { label: string; dotClass: string; color: string }
> = {
  low: {
    label: "Low Priority",
    dotClass: "bg-priority-low shadow-[0_0_8px_rgba(111,140,255,0.65)]",
    color: "#6F8CFF",
  },
  important: {
    label: "Important",
    dotClass: "bg-priority-important shadow-[0_0_8px_rgba(79,214,165,0.65)]",
    color: "#4FD6A5",
  },
  high: {
    label: "High Priority",
    dotClass: "bg-priority-high shadow-[0_0_8px_rgba(232,111,168,0.65)]",
    color: "#E86FA8",
  },
};

export function PriorityPill({
  priority,
  className,
  compact = false,
}: {
  priority: PriorityLevel;
  className?: string;
  compact?: boolean;
}) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.045] px-3 py-1 text-[12px] font-medium text-text/85 backdrop-blur-md",
        compact && "px-2.5 py-0.5 text-[11px]",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", meta.dotClass)} />
      <span className="whitespace-nowrap">{meta.label}</span>
    </span>
  );
}

export function GlowOrb({
  active = false,
  size = "md",
  className,
}: {
  active?: boolean;
  size?: "sm" | "md" | "lg" | "hero";
  className?: string;
}) {
  const shouldReduce = useReducedMotion();
  const dimensions = {
    sm: "h-24 w-24",
    md: "h-44 w-44",
    lg: "h-72 w-72",
    hero: "h-[460px] w-[460px]",
  }[size];

  return (
    <motion.div
      aria-hidden="true"
      animate={
        shouldReduce
          ? undefined
          : active
          ? { scale: [1, 1.09, 1], opacity: [0.85, 1, 0.85] }
          : { scale: [1, 1.04, 1], opacity: [0.72, 0.88, 0.72] }
      }
      transition={{
        duration: active ? 2.6 : 5.5,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className={cn(
        "pointer-events-none rounded-full bg-amber-orb blur-[18px]",
        dimensions,
        className
      )}
    />
  );
}

export function CountUpNumber({
  value,
  suffix = "",
  prefix = "",
  duration = 900,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const shouldReduce = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (shouldReduce) {
      setDisplay(value);
      return;
    }
    let start: number | null = null;
    const from = 0;
    let raf = 0;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration, shouldReduce]);

  return (
    <span className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

export function StatWidget({
  title,
  metric,
  caption,
  topRight,
  children,
  className,
}: {
  title: string;
  metric: React.ReactNode;
  caption?: React.ReactNode;
  topRight?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <GlassCard className={cn("relative flex flex-col justify-between p-6", className)}>
      <div className="relative z-10 flex items-start justify-between gap-3">
        <h3 className="font-display text-[18px] font-normal tracking-[-0.01em] text-text/95">
          {title}
        </h3>
        {topRight}
      </div>
      {children}
      <div className="relative z-10 mt-8 flex items-end justify-between gap-2">
        <div className="font-display text-[44px] leading-none font-light tracking-[-0.03em] text-text tabular-nums sm:text-[48px]">
          {metric}
        </div>
        {caption && (
          <span className="text-[12px] text-white/60 tabular-nums">{caption}</span>
        )}
      </div>
    </GlassCard>
  );
}

export function NavTab({
  href,
  label,
  active,
  layoutId = "app-nav-underline",
  onClick,
}: {
  href: string;
  label: string;
  active: boolean;
  layoutId?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        "relative px-1 py-2 text-[14px] font-normal transition-colors",
        active ? "text-text" : "text-text-secondary hover:text-text/85"
      )}
    >
      {label}
      {active && (
        <motion.span
          layoutId={layoutId}
          transition={{ type: "spring", stiffness: 380, damping: 32 }}
          className="absolute inset-x-0 -bottom-0.5 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-white/90 to-transparent"
        />
      )}
    </Link>
  );
}

export function SteelButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "steel-btn inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium transition-all active:scale-[0.98] disabled:opacity-50",
        className
      )}
    >
      {children}
    </button>
  );
}

export function GlassButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "glass-pill inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-medium text-text/90 transition-all hover:border-white/20 hover:text-text active:scale-[0.98] disabled:opacity-50",
        className
      )}
    >
      {children}
    </button>
  );
}

export function GlassInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-[14px] border border-white/10 bg-[#18191C] px-3.5 py-2.5 text-[14px] text-[#F5F3EF] caret-gold-light placeholder:text-[#6A6D73] focus:border-gold/55 focus:outline-none focus:ring-1 focus:ring-gold/30",
        className
      )}
    />
  );
}

export function GlassTextarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "w-full rounded-[14px] border border-white/10 bg-[#18191C] px-3.5 py-2.5 text-[14px] text-[#F5F3EF] caret-gold-light placeholder:text-[#6A6D73] focus:border-gold/55 focus:outline-none focus:ring-1 focus:ring-gold/30",
        className
      )}
    />
  );
}

export function GlassSelect({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "w-full rounded-[14px] border border-white/10 bg-[#18191C] px-3.5 py-2.5 text-[14px] text-[#F5F3EF] focus:border-gold/55 focus:outline-none focus:ring-1 focus:ring-gold/30",
        className
      )}
    >
      {children}
    </select>
  );
}

export function GlassSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[24px] border border-white/[0.06] bg-white/[0.03]",
        className
      )}
    />
  );
}

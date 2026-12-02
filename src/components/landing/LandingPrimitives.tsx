"use client";

import React from "react";
import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { GlassButton, GlassCard, SteelButton } from "@/components/ui/primitives";
import type { PricingPlan } from "@/config/pricing";

export function SectionHeading({
  eyebrow,
  title,
  accentWord,
  subtitle,
  align = "left",
  className,
}: {
  eyebrow: string;
  title: string;
  accentWord?: string;
  subtitle?: string;
  align?: "left" | "center";
  className?: string;
}) {
  const parts =
    accentWord && title.includes(accentWord)
      ? title.split(accentWord)
      : [title];

  return (
    <div
      className={cn(
        align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl",
        className
      )}
    >
      <p className="text-[13px] font-normal tracking-wide text-text-secondary">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-display text-[34px] font-light leading-[1.1] tracking-[-0.03em] text-text sm:text-[46px]">
        {parts.length === 2 ? (
          <>
            {parts[0]}
            <span className="font-serif italic text-gold-light">{accentWord}</span>
            {parts[1]}
          </>
        ) : (
          title
        )}
      </h2>
      {subtitle && (
        <p className="mt-4 text-[15px] leading-relaxed text-text-secondary sm:text-[16px]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function MarqueeChip({
  icon,
  label,
  className,
}: {
  icon?: React.ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass-pill inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[12.5px] font-medium text-text/90 backdrop-blur-xl",
        className
      )}
    >
      {icon && <span className="text-gold-light">{icon}</span>}
      <span className="whitespace-nowrap">{label}</span>
    </div>
  );
}

export function PricingCard({
  plan,
  yearly,
}: {
  plan: PricingPlan;
  yearly: boolean;
}) {
  const price = yearly ? plan.yearlyPrice : plan.monthlyPrice;

  return (
    <GlassCard
      hover
      className={cn(
        "relative flex flex-col justify-between p-7 sm:p-8",
        plan.highlighted
          ? "border-gold/35 bg-gradient-to-b from-[#252017]/90 via-[#191A1D]/95 to-[#151618] shadow-[inset_0_1px_0_rgba(255,210,122,0.22),0_30px_70px_-20px_rgba(232,169,58,0.24)] lg:-my-3 lg:py-10"
          : ""
      )}
    >
      {plan.highlighted && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 right-4 h-36 w-36 rounded-full bg-amber-orb opacity-30 blur-2xl"
        />
      )}

      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-[22px] font-normal text-text">
            {plan.name}
          </h3>
          {plan.badge && (
            <span className="rounded-full border border-gold/35 bg-gold/15 px-3 py-0.5 text-[11px] font-medium text-gold-light">
              {plan.badge}
            </span>
          )}
        </div>
        <p className="mt-2 min-h-[42px] text-[13.5px] leading-relaxed text-text-secondary">
          {plan.tagline}
        </p>

        <div className="mt-6 flex items-baseline gap-1.5 border-y border-white/[0.06] py-5">
          <span className="font-display text-[46px] font-light leading-none tracking-[-0.03em] text-text tabular-nums">
            ${price}
          </span>
          <span className="text-[13px] text-text-secondary">
            {price === 0 ? "forever" : yearly ? "/ mo, billed yearly" : "/ month"}
          </span>
        </div>

        <ul className="mt-6 space-y-3">
          {plan.features.map((feat) => (
            <li
              key={feat}
              className="flex items-start gap-2.5 text-[13.5px] text-text/85"
            >
              <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-gold-light">
                <Check className="h-2.5 w-2.5 stroke-[2.5]" />
              </span>
              <span>{feat}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-8">
        <Link href={plan.id === "free" ? "/signup" : `/signup?plan=${plan.id}`} className="block">
          {plan.highlighted ? (
            <SteelButton className="w-full py-3">{plan.ctaLabel}</SteelButton>
          ) : (
            <GlassButton className="w-full py-3">{plan.ctaLabel}</GlassButton>
          )}
        </Link>
      </div>
    </GlassCard>
  );
}

export function FAQItem({
  question,
  answer,
  isOpen,
  onToggle,
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="glass-panel overflow-hidden rounded-[22px] transition-colors hover:border-white/15">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
      >
        <span className="font-display text-[17px] font-normal text-text">
          {question}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-text-secondary transition-transform duration-300",
            isOpen && "rotate-180 text-gold-light"
          )}
        />
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <p className="border-t border-white/[0.05] px-6 py-4 text-[14px] leading-relaxed text-text-secondary">
              {answer}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

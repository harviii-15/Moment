export interface PricingPlan {
  id: "free" | "pro" | "team";
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  ctaLabel: string;
  highlighted?: boolean;
  badge?: string;
  features: string[];
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "free",
    name: "Free",
    tagline: "Essential rhythm for individuals building calmer days.",
    monthlyPrice: 0,
    yearlyPrice: 0,
    ctaLabel: "Start for free",
    features: [
      "Daily Timeline with draggable blocks",
      "Up to 3 active projects & 50 tasks",
      "Built-in Focus Room timer",
      "7-day habit & attention history",
      "Local & cloud sync across devices",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    tagline: "Full clarity across every project, habit, goal, and focus hour.",
    monthlyPrice: 12,
    yearlyPrice: 9,
    ctaLabel: "Choose Pro",
    highlighted: true,
    badge: "Most chosen",
    features: [
      "Unlimited projects, tasks, goals & notes",
      "Full Focus Stability & Attention Quality analytics",
      "Custom dashboard widget layouts",
      "Unlimited habit logs & yearly heatmaps",
      "One-click JSON & Markdown data export",
    ],
  },
  {
    id: "team",
    name: "Team",
    tagline: "Shared clarity when personal focus meets collaborative shipping.",
    monthlyPrice: 24,
    yearlyPrice: 19,
    ctaLabel: "Create a team",
    features: [
      "Everything in Pro for every member",
      "Shared team workspaces & project timelines",
      "Assigned task pills & activity streams",
      "Role permissions & workspace switcher",
      "Priority email & onboarding support",
    ],
  },
];

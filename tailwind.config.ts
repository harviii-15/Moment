import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg-rgb) / <alpha-value>)",
        "surface-1": "rgb(var(--surface-1-rgb) / <alpha-value>)",
        "surface-2": "rgb(var(--surface-2-rgb) / <alpha-value>)",
        "surface-3": "rgb(var(--surface-3-rgb) / <alpha-value>)",
        border: "var(--border)",
        "border-strong": "var(--border-strong)",
        text: {
          DEFAULT: "rgb(var(--text-rgb) / <alpha-value>)",
          secondary: "rgb(var(--text-secondary-rgb) / <alpha-value>)",
          tertiary: "rgb(var(--text-tertiary-rgb) / <alpha-value>)",
        },
        gold: {
          DEFAULT: "rgb(var(--gold-rgb) / <alpha-value>)",
          light: "rgb(var(--gold-light-rgb) / <alpha-value>)",
          deep: "rgb(var(--gold-deep-rgb) / <alpha-value>)",
        },
        priority: {
          low: "rgb(var(--priority-low-rgb) / <alpha-value>)",
          important: "rgb(var(--priority-important-rgb) / <alpha-value>)",
          high: "rgb(var(--priority-high-rgb) / <alpha-value>)",
        },
      },
      fontFamily: {
        display: ["var(--font-manrope)", "sans-serif"],
        sans: ["var(--font-inter)", "sans-serif"],
        serif: ["var(--font-instrument-serif)", "serif"],
      },
      borderRadius: {
        widget: "28px",
        "widget-lg": "32px",
        panel: "26px",
        tile: "14px",
      },
      boxShadow: {
        glass:
          "inset 0 1px 0 0 rgba(255,255,255,0.09), 0 20px 50px -20px rgba(0,0,0,0.85)",
        "glass-hover":
          "inset 0 1px 0 0 rgba(255,255,255,0.14), 0 24px 60px -18px rgba(0,0,0,0.9)",
        pill: "inset 0 1px 0 0 rgba(255,255,255,0.11), 0 8px 24px -8px rgba(0,0,0,0.7)",
        "amber-glow": "0 0 80px -12px rgba(232,169,58,0.35)",
      },
      backgroundImage: {
        "steel-gradient":
          "linear-gradient(180deg, #8C97AD 0%, #5E6A82 100%)",
        "amber-orb":
          "radial-gradient(circle, #FFD27A 0%, #E8A93A 38%, rgba(232,169,58,0.08) 68%, transparent 78%)",
        "vignette-top":
          "radial-gradient(60% 45% at 50% 0%, rgba(255, 255, 255, 0.045) 0%, rgba(232, 169, 58, 0.02) 45%, transparent 100%)",
      },
    },
  },
  plugins: [],
};

export default config;

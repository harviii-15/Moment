"use client";

import React from "react";
import { cn } from "@/lib/utils";

/**
 * Original abstract amber light-field artwork with fluted glass refraction
 * and subtle film grain. Zero stock photos.
 */
export function AttentionArtwork({
  customImageUrl,
  className,
}: {
  customImageUrl?: string | null;
  className?: string;
}) {
  if (customImageUrl) {
    return (
      <div
        className={cn("absolute inset-0 bg-cover bg-center", className)}
        style={{ backgroundImage: `url(${customImageUrl})` }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-black/35" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 overflow-hidden bg-[#1D1206]",
        className
      )}
    >
      {/* Base warm amber gradient field */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(85% 95% at 22% 45%, #FFCF70 0%, #E89E2E 32%, #9A540E 64%, #251305 100%)",
        }}
      />
      {/* Sculptural warm light wave */}
      <svg
        viewBox="0 0 420 260"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full opacity-90"
      >
        <defs>
          <radialGradient id="amberWaveA" cx="32%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#FFF2C6" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#F5B249" stopOpacity="0.65" />
            <stop offset="75%" stopColor="#8F490A" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#1B0E04" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="amberFold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE4A3" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#D6831B" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#140A03" stopOpacity="0.7" />
          </linearGradient>
        </defs>
        <ellipse cx="145" cy="128" rx="165" ry="120" fill="url(#amberWaveA)" />
        <path
          d="M 190 -20 C 235 60, 185 155, 255 270 L 420 270 L 420 -20 Z"
          fill="url(#amberFold)"
          opacity="0.7"
        />
        <path
          d="M 245 -10 C 295 85, 235 165, 310 270"
          stroke="#FFE19D"
          strokeOpacity="0.32"
          strokeWidth="2.5"
          fill="none"
        />
        <path
          d="M 272 -10 C 315 80, 270 170, 335 270"
          stroke="#FFD077"
          strokeOpacity="0.18"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>

      {/* Subtle vertical fluted glass refraction on left third */}
      <div
        className="absolute inset-y-0 left-0 w-[44%] opacity-35 mix-blend-overlay"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(255,255,255,0.28) 0px, rgba(255,255,255,0.28) 2px, rgba(0,0,0,0.3) 4px, transparent 8px)",
        }}
      />

      {/* Film grain & readability vignette */}
      <div className="grain-overlay absolute inset-0 opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25" />
    </div>
  );
}

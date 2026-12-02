"use client";

import React, { useRef } from "react";
import { ImagePlus, RotateCcw } from "lucide-react";
import { useMoment } from "@/context/MomentContext";
import { CountUpNumber, GlassCard } from "@/components/ui/primitives";
import { AttentionArtwork } from "./AttentionArtwork";

export function AttentionQualityWidget() {
  const { attentionQuality, profile, updateProfile, previewMode } = useMoment();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateProfile({ attentionImageUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <GlassCard
      variant="amber"
      hover
      className="group relative flex min-h-[208px] flex-col justify-between p-6"
    >
      <AttentionArtwork customImageUrl={profile.attentionImageUrl} />

      <div className="relative z-10 flex items-start justify-between gap-2">
        <h3 className="font-display text-[18px] font-normal tracking-[-0.01em] text-text drop-shadow-sm">
          Attention Quality
        </h3>

        {!previewMode && (
          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
              aria-label="Upload custom attention card background"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Customize ambient artwork"
              aria-label="Upload custom artwork"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 backdrop-blur-md transition hover:bg-black/60"
            >
              <ImagePlus className="h-3.5 w-3.5" />
            </button>
            {profile.attentionImageUrl && (
              <button
                type="button"
                onClick={() => updateProfile({ attentionImageUrl: null })}
                title="Reset to default amber light-field"
                aria-label="Reset artwork"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 backdrop-blur-md transition hover:bg-black/60"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="relative z-10 mt-10 flex items-end justify-between gap-3">
        <span className="font-display text-[44px] font-light leading-none tracking-[-0.03em] text-text tabular-nums sm:text-[48px]">
          <CountUpNumber value={attentionQuality} suffix="%" />
        </span>
        <span className="text-[12px] font-normal text-white/75">
          Last 60 min
        </span>
      </div>
    </GlassCard>
  );
}

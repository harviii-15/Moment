import React from "react";
import { MomentProvider } from "@/context/MomentContext";
import { AppTopNav } from "@/components/dashboard/AppTopNav";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <MomentProvider>
      <div className="relative min-h-screen bg-[#060607] p-0 sm:p-4 lg:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-vignette-top"
        />
        <div className="relative mx-auto min-h-[calc(100vh-3rem)] max-w-[1400px] overflow-x-clip border-white/[0.06] bg-bg px-4 pb-24 pt-5 shadow-[0_40px_120px_rgba(0,0,0,0.9)] sm:rounded-[34px] sm:border sm:px-7 sm:pb-12 sm:pt-6 lg:px-10">
          {/* Top-center subtle ambient vignette inside the rounded outer frame */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-vignette-top"
          />
          <AppTopNav />
          <main className="relative z-10">{children}</main>
        </div>
      </div>
    </MomentProvider>
  );
}

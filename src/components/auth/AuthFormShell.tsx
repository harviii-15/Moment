"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Eye, EyeOff, Play } from "lucide-react";
import { motion } from "motion/react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { AttentionArtwork } from "@/components/dashboard/AttentionArtwork";
import {
  GlassButton,
  GlassCard,
  GlassInput,
  MomentLogo,
  SteelButton,
} from "@/components/ui/primitives";

const STORAGE_KEY = "moment_workspace_state_v1";

function syncLocalProfile(name: string, email: string) {
  try {
    const cleanName = name.trim() || email.split("@")[0] || "MOMENT Member";
    const parts = cleanName.split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : cleanName.slice(0, 2).toUpperCase();
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      parsed.profile = {
        ...(parsed.profile || {}),
        fullName: cleanName,
        email,
        initials,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
  } catch {
    // ignore storage errors
  }
}

export function AuthFormShell({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const isSignup = mode === "signup";

  const passwordStrength =
    password.length === 0
      ? 0
      : password.length < 6
      ? 1
      : password.length < 10
      ? 2
      : 3;

  const handleForgotPassword = async () => {
    setError(null);
    setNotice(null);
    if (!email.trim()) {
      setError("Enter your email address first so we know where to send a reset link.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setNotice(
        `Local preview mode is active—enter any password (6+ characters) for ${email} to sign in.`
      );
      return;
    }
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    });
    if (resetErr) {
      setError(resetErr.message);
      return;
    }
    setNotice("Password reset instructions have been sent to your email.");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    try {
      const supabase = createClient();
      if (!supabase) {
        const maxAge = rememberMe ? 604800 : 86400;
        document.cookie = `moment_local_session=1; path=/; max-age=${maxAge}; SameSite=Lax`;
        syncLocalProfile(
          isSignup ? fullName : email.split("@")[0],
          email.trim()
        );
        router.push("/app");
        router.refresh();
        return;
      }

      if (isSignup) {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName.trim() || email.split("@")[0],
            },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (data.session) {
          router.push("/app");
          router.refresh();
        } else {
          setNotice(
            "Account created. Check your inbox to confirm your email before signing in."
          );
        }
      } else {
        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInErr) {
          setError(signInErr.message);
          return;
        }
        router.push("/app");
        router.refresh();
      }
    } catch {
      setError("Unable to complete authentication. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-bg text-text">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-vignette-top"
      />

      <div className="mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-6 p-4 sm:p-8 lg:grid-cols-12">
        {/* Form Side */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col justify-between lg:col-span-6 lg:py-6 lg:pr-6"
        >
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2">
              <MomentLogo showWordmark />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] text-text-secondary transition hover:text-text"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to site
            </Link>
          </div>

          <GlassCard className="my-8 p-7 sm:p-9">
            {/* Segmented Mode Switcher */}
            <div className="mb-6 inline-flex rounded-full border border-white/[0.08] bg-surface-1/90 p-1">
              <Link
                href="/login"
                className={cn(
                  "rounded-full px-4 py-1.5 text-[12.5px] font-medium transition",
                  !isSignup
                    ? "bg-white/12 text-text shadow-sm"
                    : "text-text-secondary hover:text-text"
                )}
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className={cn(
                  "rounded-full px-4 py-1.5 text-[12.5px] font-medium transition",
                  isSignup
                    ? "bg-white/12 text-text shadow-sm"
                    : "text-text-secondary hover:text-text"
                )}
              >
                Sign up
              </Link>
            </div>

            <p className="text-[12px] uppercase tracking-[0.16em] text-gold-light/85">
              {isSignup ? "Create workspace" : "Welcome back"}
            </p>
            <h1 className="mt-2 font-display text-[32px] font-light tracking-[-0.03em] text-text sm:text-[38px]">
              {isSignup ? "Begin your calmer cadence." : "Log in to MOMENT."}
            </h1>
            <p className="mt-2 text-[14px] text-text-secondary">
              {isSignup
                ? "Set up your personal studio for tasks, timelines, and deep work."
                : "Enter your workspace credentials or explore with live demo data."}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              {isSignup && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-[12px] text-text-secondary"
                  >
                    Full Name
                  </label>
                  <GlassInput
                    id="auth-name"
                    required
                    autoComplete="name"
                    placeholder="Kate Schowalter"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1.5 block text-[12px] text-text-secondary"
                >
                  Email Address
                </label>
                <GlassInput
                  id="auth-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="kate@studio.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-[12px] text-text-secondary"
                  >
                    Password
                  </label>
                  {!isSignup && (
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-[12px] text-text-secondary transition hover:text-gold-light"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <GlassInput
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete={isSignup ? "new-password" : "current-password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary transition hover:text-text"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {isSignup && password.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5">
                    {[1, 2, 3].map((lvl) => (
                      <span
                        key={lvl}
                        className={cn(
                          "h-1 flex-1 rounded-full transition-colors",
                          passwordStrength >= lvl
                            ? lvl === 1
                              ? "bg-priority-high"
                              : lvl === 2
                              ? "bg-gold"
                              : "bg-priority-important"
                            : "bg-white/10"
                        )}
                      />
                    ))}
                    <span className="ml-1.5 text-[11px] text-text-secondary">
                      {passwordStrength === 1
                        ? "Too short"
                        : passwordStrength === 2
                        ? "Good"
                        : "Strong"}
                    </span>
                  </div>
                )}
              </div>

              {!isSignup && (
                <label className="flex cursor-pointer items-center gap-2.5 pt-0.5 text-[12.5px] text-text-secondary select-none">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={rememberMe}
                    onClick={() => setRememberMe((v) => !v)}
                    className={cn(
                      "flex h-4 w-4 items-center justify-center rounded-[5px] border transition",
                      rememberMe
                        ? "border-gold bg-gold text-bg"
                        : "border-white/25 bg-transparent"
                    )}
                  >
                    {rememberMe && <Check className="h-3 w-3 stroke-[3]" />}
                  </button>
                  <span>Keep me signed in for 7 days</span>
                </label>
              )}

              {error && (
                <p className="rounded-[14px] border border-priority-high/35 bg-priority-high/10 px-3.5 py-2.5 text-[13px] text-priority-high">
                  {error}
                </p>
              )}

              {notice && (
                <p className="rounded-[14px] border border-gold/35 bg-gold/10 px-3.5 py-2.5 text-[13px] text-gold-light">
                  {notice}
                </p>
              )}

              <SteelButton
                type="submit"
                disabled={loading}
                className="mt-2 w-full py-3 text-[14px]"
              >
                {loading
                  ? "Entering workspace..."
                  : isSignup
                  ? "Create account"
                  : "Log in"}
              </SteelButton>
            </form>

            <div className="my-5 flex items-center gap-3 text-[12px] text-text-tertiary">
              <span className="h-px flex-1 bg-white/[0.07]" />
              <span>or</span>
              <span className="h-px flex-1 bg-white/[0.07]" />
            </div>

            <Link href="/app?demo=1" className="block">
              <GlassButton type="button" className="w-full py-2.5 text-[13.5px]">
                <Play className="h-3.5 w-3.5 fill-current text-gold-light" />
                Try Demo Workspace (no sign-up)
              </GlassButton>
            </Link>

            <p className="mt-6 text-center text-[13px] text-text-secondary">
              {isSignup ? "Already have an account?" : "New to MOMENT?"}{" "}
              <Link
                href={isSignup ? "/login" : "/signup"}
                className="text-gold-light hover:underline"
              >
                {isSignup ? "Log in" : "Sign up"}
              </Link>
            </p>
          </GlassCard>

          <p className="text-[12px] text-text-tertiary">
            MOMENT · No AI assistants, no tracking, plain-math metrics.
          </p>
        </motion.div>

        {/* Amber Light-Field Side */}
        <div className="relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[32px] border border-white/15 p-8 sm:p-12 lg:col-span-6">
          <AttentionArtwork />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded-full border border-white/20 bg-black/30 px-3.5 py-1 text-[12px] text-white/85 backdrop-blur-md">
              Personal Productivity Studio
            </span>
            <span className="text-[12px] text-white/75 tabular-nums">
              88% Attention Quality
            </span>
          </div>

          <div className="relative z-10 mt-16 max-w-md">
            <h2 className="font-display text-[32px] font-light leading-[1.15] tracking-[-0.025em] text-text sm:text-[42px]">
              Make every{" "}
              <span className="font-serif italic text-gold-light">moment</span>{" "}
              count.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-white/80">
              Plan your daily timeline, protect your deep work blocks, and see
              steady progress across every goal and habit.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

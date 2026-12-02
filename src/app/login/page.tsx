import type { Metadata } from "next";
import { AuthFormShell } from "@/components/auth/AuthFormShell";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your MOMENT personal productivity studio.",
};

export default function LoginPage() {
  return <AuthFormShell mode="login" />;
}

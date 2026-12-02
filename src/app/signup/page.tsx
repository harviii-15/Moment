import type { Metadata } from "next";
import { AuthFormShell } from "@/components/auth/AuthFormShell";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create your free MOMENT workspace.",
};

export default function SignupPage() {
  return <AuthFormShell mode="signup" />;
}

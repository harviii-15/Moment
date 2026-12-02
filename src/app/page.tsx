import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { LandingPageClient } from "@/components/landing/LandingPageClient";

export default async function HomePage() {
  const cookieStore = await cookies();
  let isSignedIn = cookieStore.get("moment_local_session")?.value === "1";

  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      isSignedIn = true;
    }
  }

  return <LandingPageClient isSignedIn={isSignedIn} />;
}

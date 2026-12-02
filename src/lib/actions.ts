"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { DashboardLayout } from "@/types/moment";

export async function saveDashboardLayoutAction(
  workspaceId: string,
  layout: DashboardLayout
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { persisted: "local" as const };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { persisted: "local" as const };
  }

  const { error } = await supabase.from("dashboard_layouts").upsert(
    {
      user_id: user.id,
      workspace_id: workspaceId,
      visible_widgets: layout.visibleWidgets,
      widget_order: layout.widgetOrder,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id,workspace_id" }
  );

  if (error) {
    return { persisted: "local" as const, error: error.message };
  }

  revalidatePath("/app");
  return { persisted: "supabase" as const };
}

export async function createTaskAction(payload: {
  workspaceId: string;
  title: string;
  priority: "low" | "important" | "high";
  dueDate: string;
  projectId?: string | null;
}) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { persisted: "local" as const };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { persisted: "local" as const };

  await supabase.from("tasks").insert({
    workspace_id: payload.workspaceId,
    user_id: user.id,
    project_id: payload.projectId ?? null,
    title: payload.title,
    priority: payload.priority,
    due_date: payload.dueDate,
    status: "todo",
  });

  revalidatePath("/app");
  revalidatePath("/app/tasks");
  return { persisted: "supabase" as const };
}

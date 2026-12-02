import { createClient } from "@supabase/supabase-js";
import {
  DEMO_GOALS,
  DEMO_HABITS,
  DEMO_NOTES,
  DEMO_PROJECTS,
  DEMO_TASKS,
  DEMO_TIMELINE_EVENTS,
  DEMO_FOCUS_SESSIONS,
} from "../src/lib/mock-data";

async function seed() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.log(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Skipping remote seed — MOMENT runs with built-in local mock data automatically."
    );
    return;
  }

  const supabase = createClient(url, serviceKey);

  const demoEmail = process.env.SEED_USER_EMAIL || "kate@moment.app";
  const demoPassword = process.env.SEED_USER_PASSWORD || "MomentDemo2026!";

  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  let userId = existingUsers.users.find((u) => u.email === demoEmail)?.id;

  if (!userId) {
    const { data, error } = await supabase.auth.admin.createUser({
      email: demoEmail,
      password: demoPassword,
      email_confirm: true,
      user_metadata: { full_name: "Kate Schowalter" },
    });
    if (error) throw error;
    userId = data.user.id;
  }

  const { data: ws } = await supabase
    .from("workspaces")
    .select("id")
    .eq("owner_id", userId)
    .limit(1)
    .single();

  if (!ws) {
    throw new Error("Expected personal workspace to be created by trigger.");
  }

  const workspaceId = ws.id;

  const { data: insertedProjects } = await supabase
    .from("projects")
    .insert(
      DEMO_PROJECTS.filter((p) => p.workspaceId === "ws-personal").map((p) => ({
        workspace_id: workspaceId,
        user_id: userId,
        title: p.title,
        description: p.description,
        status: p.status,
        color: p.color,
        start_date: p.startDate,
        due_date: p.dueDate,
        progress: p.progress,
      }))
    )
    .select();

  const firstProjectId = insertedProjects?.[0]?.id ?? null;

  await supabase.from("tasks").insert(
    DEMO_TASKS.filter((t) => t.workspaceId === "ws-personal").map((t) => ({
      workspace_id: workspaceId,
      project_id: firstProjectId,
      user_id: userId,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      due_date: t.dueDate,
      estimated_minutes: t.estimatedMinutes,
      is_daily_goal: Boolean(t.isDailyGoal),
    }))
  );

  await supabase.from("events").insert(
    DEMO_TIMELINE_EVENTS.filter((e) => e.workspaceId === "ws-personal").map((e) => ({
      workspace_id: workspaceId,
      user_id: userId,
      event_date: e.date,
      title: e.title,
      category: e.category,
      priority: e.priority,
      start_hour: e.startHour,
      end_hour: e.endHour,
      icon: e.icon,
      notes: e.notes ?? null,
      completed: Boolean(e.completed),
    }))
  );

  await supabase.from("focus_sessions").insert(
    DEMO_FOCUS_SESSIONS.map((f) => ({
      workspace_id: workspaceId,
      user_id: userId,
      session_date: f.date,
      label: f.label,
      planned_minutes: f.plannedMinutes,
      duration_seconds: f.durationSeconds,
      pause_count: f.pauseCount,
      interruption_count: f.interruptionCount,
      completed: f.completed,
    }))
  );

  await supabase.from("habits").insert(
    DEMO_HABITS.map((h) => ({
      workspace_id: workspaceId,
      user_id: userId,
      title: h.title,
      cadence: h.cadence,
      target_days_per_week: h.targetDaysPerWeek,
      streak: h.streak,
      best_streak: h.bestStreak,
      icon: h.icon,
    }))
  );

  for (const g of DEMO_GOALS) {
    const { data: insertedGoal } = await supabase
      .from("goals")
      .insert({
        workspace_id: workspaceId,
        user_id: userId,
        title: g.title,
        category: g.category,
        target_date: g.targetDate,
        progress: g.progress,
      })
      .select()
      .single();

    if (insertedGoal) {
      await supabase.from("milestones").insert(
        g.milestones.map((m) => ({
          goal_id: insertedGoal.id,
          user_id: userId,
          title: m.title,
          completed: m.completed,
        }))
      );
    }
  }

  await supabase.from("notes").insert(
    DEMO_NOTES.map((n) => ({
      workspace_id: workspaceId,
      user_id: userId,
      title: n.title,
      content: n.content,
      tag: n.tag,
      pinned: n.pinned,
    }))
  );

  console.log(`Seeded MOMENT workspace for ${demoEmail} successfully.`);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

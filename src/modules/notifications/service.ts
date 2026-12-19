import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type NotificationChannel = "in_app" | "email" | "sms" | "whatsapp";

export interface NotificationRecord {
  id: string;
  eventType: string;
  title: string;
  body: string;
  actionUrl: string | null;
  readAt: string | null;
  createdAt: string;
}

export async function getMyNotifications(
  limit = 25
): Promise<NotificationRecord[]> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("notifications")
    .select("id, event_type, title, body, action_url, read_at, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    eventType: row.event_type,
    title: row.title,
    body: row.body,
    actionUrl: row.action_url,
    readAt: row.read_at,
    createdAt: row.created_at,
  }));
}

export async function enqueueNotification(input: {
  userId: string;
  eventType: string;
  title: string;
  body: string;
  actionUrl?: string;
  channel?: NotificationChannel;
}): Promise<void> {
  const supabase = createSupabaseAdminClient();

  await supabase.from("notifications").insert({
    user_id: input.userId,
    channel: input.channel ?? "in_app",
    event_type: input.eventType,
    title: input.title,
    body: input.body,
    action_url: input.actionUrl ?? null,
  });
}
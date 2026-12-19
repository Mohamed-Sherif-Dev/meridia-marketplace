import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CreateSupportTicketSchema } from "@/lib/validation/schemas";

export interface SupportTicketSummary {
  id: string;
  ticketNumber: string;
  category: string;
  priority: string;
  status: string;
  subject: string;
  createdAt: string;
}

export async function getMySupportTickets(): Promise<SupportTicketSummary[]> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return [];

  const { data, error } = await supabase
    .from("support_tickets")
    .select("id, ticket_number, category, priority, status, subject, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return data.map((row) => ({
    id: row.id,
    ticketNumber: row.ticket_number,
    category: row.category,
    priority: row.priority,
    status: row.status,
    subject: row.subject,
    createdAt: row.created_at,
  }));
}

export async function createSupportTicket(rawInput: unknown): Promise<{
  ok: boolean;
  ticketNumber?: string;
  error?: string;
}> {
  const parsed = CreateSupportTicketSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid ticket input.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required." };
  }

  const input = parsed.data;
  const ticketNumber = `SUP-${Date.now().toString(36).toUpperCase()}`;

  const { data: ticket, error: ticketError } = await supabase
    .from("support_tickets")
    .insert({
      ticket_number: ticketNumber,
      user_id: user.id,
      booking_id: input.bookingId ?? null,
      category: input.category,
      priority: input.priority,
      subject: input.subject,
      status: "open",
    })
    .select("id, ticket_number")
    .single();

  if (ticketError || !ticket) {
    return { ok: false, error: "Failed to create support ticket." };
  }

  await supabase.from("support_messages").insert({
    ticket_id: ticket.id,
    sender_user_id: user.id,
    body: input.message,
    is_internal_note: false,
  });

  return { ok: true, ticketNumber: ticket.ticket_number };
}
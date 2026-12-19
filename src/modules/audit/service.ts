import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/types/domain.types";

export interface AuditLogInput {
  actorUserId: string | null;
  actorRole: UserRole | "system";
  action: string;
  entityType: string;
  entityId?: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
  ipAddress?: string;
}

export async function writeAuditLog(input: AuditLogInput): Promise<void> {
  const supabase = createSupabaseAdminClient();

  const { error } = await supabase.from("audit_logs").insert({
    actor_user_id: input.actorUserId,
    actor_role: input.actorRole,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId ?? null,
    before_state: input.beforeState ?? null,
    after_state: input.afterState ?? null,
    ip_address: input.ipAddress ?? null,
  });

  if (error) {
    console.error("Failed to write audit log:", error.message);
  }
}
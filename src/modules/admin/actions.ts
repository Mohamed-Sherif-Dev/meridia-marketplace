"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  getCurrentUserProfile,
  userIsAdmin,
} from "@/modules/identity/service";

export type AdminProviderActionStatus =
  | "under_review"
  | "verified"
  | "rejected";

export interface AdminActionResult {
  ok: boolean;
  error?: string;
}

const ALLOWED_STATUSES: ReadonlySet<string> = new Set([
  "under_review",
  "verified",
  "rejected",
]);

export async function updateProviderStatusAction(
  providerId: string,
  nextStatus: AdminProviderActionStatus
): Promise<AdminActionResult> {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    return { ok: false, error: "Authentication required." };
  }

  if (!userIsAdmin(profile)) {
    return { ok: false, error: "Admin privileges required." };
  }

  if (!providerId.trim() || !ALLOWED_STATUSES.has(nextStatus)) {
    return { ok: false, error: "Invalid provider status update request." };
  }

  const admin = createSupabaseAdminClient();
  const { error } = await admin
    .from("providers")
    .update({
      verification_status: nextStatus,
      is_active: nextStatus === "verified",
    })
    .eq("id", providerId);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/ar/admin");
  revalidatePath("/en/admin");
  return { ok: true };
}
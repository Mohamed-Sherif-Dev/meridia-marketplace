import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CurrencyCode } from "@/lib/currency/config";
import type { Locale } from "@/lib/i18n/config";
import type { UserRole } from "@/types/domain.types";

export interface AuthenticatedProfile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  avatarUrl: string | null;
  preferredLocale: Locale;
  preferredCurrency: CurrencyCode;
  roles: UserRole[];
}

interface RoleJoinRow {
  roles: {
    name: string;
  } | null;
}

export async function getCurrentUserProfile(): Promise<AuthenticatedProfile | null> {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .select(
      "id, email, full_name, phone, avatar_url, preferred_locale, preferred_currency"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profileRow) {
    return null;
  }

  const { data: roleRows } = await supabase
    .from("user_roles")
    .select("roles(name)")
    .eq("user_id", user.id);

  const roles: UserRole[] = [];
  if (Array.isArray(roleRows)) {
    for (const row of roleRows as unknown as RoleJoinRow[]) {
      const roleName = row.roles?.name;
      if (
        roleName === "traveler" ||
        roleName === "provider_owner" ||
        roleName === "provider_staff" ||
        roleName === "support_agent" ||
        roleName === "finance_admin" ||
        roleName === "super_admin"
      ) {
        roles.push(roleName);
      }
    }
  }

  return {
    id: profileRow.id,
    email: profileRow.email,
    fullName: profileRow.full_name,
    phone: profileRow.phone,
    avatarUrl: profileRow.avatar_url,
    preferredLocale: profileRow.preferred_locale === "en" ? "en" : "ar",
    preferredCurrency: profileRow.preferred_currency as CurrencyCode,
    roles,
  };
}

export function userHasRole(
  profile: AuthenticatedProfile | null,
  role: UserRole
): boolean {
  if (!profile) return false;
  return profile.roles.includes(role);
}

export function userIsAdmin(profile: AuthenticatedProfile | null): boolean {
  if (!profile) return false;
  return profile.roles.some(
    (role) =>
      role === "super_admin" ||
      role === "finance_admin" ||
      role === "support_agent"
  );
}